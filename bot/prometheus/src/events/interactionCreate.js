import { Events, MessageFlags } from 'discord.js';
import { logger } from '../utils/logger.js';
import { getGuildConfig } from '../services/guildConfig.js';
import { handleApplicationModal } from '../commands/Community/apply.js';
import { handleApplicationReviewModal } from '../commands/Community/app-admin.js';
import { handleInteractionError, createError, ErrorTypes } from '../utils/errorHandler.js';
import { MessageTemplates } from '../utils/messageTemplates.js';
import { InteractionHelper } from '../utils/interactionHelper.js';
import { createInteractionTraceContext, runWithTraceContext } from '../utils/traceContext.js';
import { validateChatInputPayloadOrThrow } from '../utils/commandInputValidation.js';
import { enforceAbuseProtection, formatCooldownDuration } from '../utils/abuseProtection.js';
import { isGuildLicensed } from '../services/licensingService.js';
import { handleHelpSelect } from '../commands/Core/help.js';
import { handleLeaderboardSelect } from '../commands/Leveling/leaderboard.js';

function withTraceContext(context = {}, traceContext = {}) {
  return {
    traceId: traceContext.traceId,
    guildId: context.guildId || traceContext.guildId,
    userId: context.userId || traceContext.userId,
    command: context.commandName || traceContext.command,
    ...context
  };
}

export default {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    const interactionTraceContext = createInteractionTraceContext(interaction);
    interaction.traceContext = interactionTraceContext;
    interaction.traceId = interactionTraceContext.traceId;

    return runWithTraceContext(interactionTraceContext, async () => {
      try {
        InteractionHelper.patchInteractionResponses(interaction);

        if (interaction.isChatInputCommand()) {
          try {
            logger.info(`Command executed: /${interaction.commandName} by ${interaction.user.tag}`, {
              event: 'interaction.command.received',
              traceId: interactionTraceContext.traceId,
              guildId: interaction.guildId,
              userId: interaction.user?.id,
              command: interaction.commandName
            });

            validateChatInputPayloadOrThrow(interaction, withTraceContext({
              type: 'command_input_validation',
              commandName: interaction.commandName
            }, interactionTraceContext));

            const command = client.commands.get(interaction.commandName);

            if (!command) {
              throw createError(
                `No command matching ${interaction.commandName} was found.`,
                ErrorTypes.CONFIGURATION,
                'Sorry, that command does not exist.',
                withTraceContext({ commandName: interaction.commandName }, interactionTraceContext)
              );
            }

            // Pre-defer interactions that do not require an immediate modal to prevent timeouts during DB checks
            const subCmd = interaction.options?.getSubcommand(false);
            const needsModal = (interaction.commandName === 'apply' && subCmd === 'submit') || 
                               (interaction.commandName === 'app-admin' && subCmd === 'setup') ||
                               (interaction.commandName === 'embedbuilder');
            
            if (!needsModal) {
                // Determine deferral flags based on command configuration (e.g. some might need ephemeral)
                // For safety, most commands default to non-ephemeral unless specified, but we can safely let InteractionHelper handle the first defer.
                // Actually, let's defer normally, the command itself will safely switch to editReply.
                await InteractionHelper.safeDefer(interaction);
            }

            const abuseProtection = await enforceAbuseProtection(interaction, command, interaction.commandName);
            if (!abuseProtection.allowed) {
              const formattedCooldown = formatCooldownDuration(abuseProtection.remainingMs);
              throw createError(
                `Risky command cooldown active for ${interaction.commandName}`,
                ErrorTypes.RATE_LIMIT,
                `This command is on cooldown. Please wait ${formattedCooldown} before trying again.`,
                withTraceContext({
                  commandName: interaction.commandName,
                  subtype: 'command_cooldown',
                  expected: true,
                  cooldownMs: abuseProtection.remainingMs,
                  cooldownWindowMs: abuseProtection.policy?.windowMs,
                  cooldownMaxAttempts: abuseProtection.policy?.maxAttempts
                }, interactionTraceContext)
              );
            }

            let guildConfig = null;
            if (interaction.guild) {
              const licenseExempt = new Set(['activate', 'license', 'trial', 'ping', 'support']);
              if (!licenseExempt.has(interaction.commandName)) {
                const licensed = await isGuildLicensed(interaction.guild.id);
                if (!licensed) {
                  const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = await import('discord.js');
                  const { sapphireCard, SAPPHIRE_COLORS } = await import('../utils/embeds.js');
                  const { ICONS } = await import('../utils/icons.js');
                  const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                      .setCustomId('lic_start_trial')
                      .setLabel('Start 3-Day Free Trial')
                      .setEmoji(ICONS.boost)
                      .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                      .setLabel('Get License')
                      .setStyle(ButtonStyle.Link)
                      .setURL('https://discord.gg/QnWNz2dKCE')
                  );
                  return await InteractionHelper.safeEditReply(interaction, {
                    embeds: [
                      sapphireCard({
                        title: `${ICONS.shield}  This Server Is Not Activated`,
                        lines: [
                          'All **99** Prometheus commands unlock immediately after activation.',
                          'Run `/activate <key>` or click below to start a **72-hour free trial**.'
                        ],
                        color: SAPPHIRE_COLORS.accent
                      })
                    ],
                    components: [row]
                  });
                }
              }

              guildConfig = await getGuildConfig(client, interaction.guild.id, interactionTraceContext);
              if (guildConfig?.disabledCommands?.[interaction.commandName]) {
                throw createError(
                  `Command ${interaction.commandName} is disabled in this guild`,
                  ErrorTypes.CONFIGURATION,
                  'This command has been disabled for this server.',
                  withTraceContext({ commandName: interaction.commandName, guildId: interaction.guild.id }, interactionTraceContext)
                );
              }

              // Role and Permission Gating: Ensure only staff with assigned roles or management permissions can run administrative commands
              const category = command.category?.toLowerCase();
              const restrictedCategories = ['moderation', 'logging', 'welcome', 'jointocreate', 'verification', 'reaction_roles'];
              if (restrictedCategories.includes(category)) {
                const isOwner = interaction.guild.ownerId === interaction.user.id;
                const isAdmin = interaction.memberPermissions?.has('Administrator') || interaction.memberPermissions?.has('ManageGuild') || interaction.memberPermissions?.has('ModerateMembers');
                const hasModRole = guildConfig?.modRole && interaction.member?.roles?.cache?.has?.(guildConfig.modRole);
                const hasAdminRole = guildConfig?.adminRole && interaction.member?.roles?.cache?.has?.(guildConfig.adminRole);

                if (!isOwner && !isAdmin && !hasModRole && !hasAdminRole) {
                  throw createError(
                    `User ${interaction.user.tag} lacks staff permissions for /${interaction.commandName}`,
                    ErrorTypes.PERMISSION,
                    '🛡️ **Staff Only**: You do not have the required Staff / Moderator role assigned to execute this command.',
                    withTraceContext({ commandName: interaction.commandName, guildId: interaction.guild.id }, interactionTraceContext)
                  );
                }
              }
            }

            await command.execute(interaction, guildConfig, client);
          } catch (error) {
            await handleInteractionError(interaction, error, withTraceContext({
              type: 'command',
              commandName: interaction.commandName
            }, interactionTraceContext));
          }
        } else if (interaction.isAutocomplete()) {
          // Handle autocomplete interactions
          const focusedOption = interaction.options.getFocused(true);
          
          if (interaction.commandName === 'apply' && focusedOption.name === 'application') {
            try {
              const { getApplicationRoles } = await import('../utils/database.js');
              const roles = await getApplicationRoles(client, interaction.guildId);
              const roleName = interaction.options.getString('application', false);
              
              // Filter: only show enabled applications
              const filtered = roles.filter(role =>
                role.enabled !== false && 
                role.name.toLowerCase().startsWith(roleName?.toLowerCase() || '')
              );
              
              await interaction.respond(
                filtered.slice(0, 25).map(role => ({
                  name: `${role.name}${role.enabled === false ? ' (disabled)' : ''}`,
                  value: role.name
                }))
              );
            } catch (error) {
              logger.error('Error handling autocomplete:', {
                error: error.message,
                guildId: interaction.guildId,
                commandName: interaction.commandName
              });
              await interaction.respond([]);
            }
          } else if (interaction.commandName === 'app-admin' && focusedOption.name === 'application') {
            try {
              const { getApplicationRoles } = await import('../utils/database.js');
              const roles = await getApplicationRoles(client, interaction.guildId);
              const appName = interaction.options.getString('application', false);
              
              // Show all applications (enabled and disabled), but mark disabled ones
              const filtered = roles.filter(role =>
                role.name.toLowerCase().startsWith(appName?.toLowerCase() || '')
              );
              
              await interaction.respond(
                filtered.slice(0, 25).map(role => ({
                  name: `${role.name}${role.enabled === false ? ' (disabled)' : ''}`,
                  value: role.name
                }))
              );
            } catch (error) {
              logger.error('Error handling app-admin autocomplete:', {
                error: error.message,
                guildId: interaction.guildId,
                commandName: interaction.commandName
              });
              await interaction.respond([]);
            }
          } else if (interaction.commandName === 'reactroles' && focusedOption.name === 'panel') {
            try {
              const { getAllReactionRoleMessages, deleteReactionRoleMessage } = await import('../services/reactionRoleService.js');
              const guildId = interaction.guildId;
              const guild = interaction.guild;
              
              let panels = await getAllReactionRoleMessages(client, guildId);
              
              if (!panels || panels.length === 0) {
                await interaction.respond([]);
                return;
              }
              
              // Filter out panels whose messages no longer exist
              const validPanels = [];
              for (const panel of panels) {
                if (!panel.messageId || !panel.channelId) {
                  continue;
                }
                
                const channel = guild.channels.cache.get(panel.channelId);
                if (!channel) {
                  await deleteReactionRoleMessage(client, guildId, panel.messageId).catch(() => {});
                  continue;
                }
                
                const msg = await channel.messages.fetch(panel.messageId).catch(() => null);
                if (!msg) {
                  await deleteReactionRoleMessage(client, guildId, panel.messageId).catch(() => {});
                  continue;
                }
                validPanels.push(panel);
              }
              
              if (validPanels.length === 0) {
                await interaction.respond([]);
                return;
              }
              
              const choices = await Promise.all(
                validPanels.slice(0, 25).map(async panel => {
                  try {
                    const channel = guild.channels.cache.get(panel.channelId);
                    if (!channel) return null;
                    
                    const msg = await channel.messages.fetch(panel.messageId).catch(() => null);
                    if (!msg) return null;
                    
                    const title = msg?.embeds?.[0]?.title ?? 'Untitled Panel';
                    const channelName = channel?.name ?? 'unknown';
                    
                    return {
                      name: `${title} (${channelName})`.substring(0, 100),
                      value: panel.messageId
                    };
                  } catch (e) {
                    return null;
                  }
                })
              );
              
              const validChoices = choices.filter(c => c !== null);
              await interaction.respond(validChoices);
            } catch (error) {
              logger.error('Error handling reactroles autocomplete:', {
                error: error.message,
                guildId: interaction.guildId,
                commandName: interaction.commandName
              });
              await interaction.respond([]);
            }
          }
        } else if (interaction.isButton()) {
          if (interaction.customId.startsWith('vc_knock_allow_') || interaction.customId.startsWith('vc_knock_deny_')) {
            try {
              const { getTemporaryChannelInfo } = await import('../utils/database.js');
              const { errorEmbed, successEmbed } = await import('../utils/embeds.js');
              const vc = interaction.channel;
              const info = await getTemporaryChannelInfo(client, interaction.guildId, vc?.id);
              if (!info || info.ownerId !== interaction.user.id) {
                return await interaction.reply({ embeds: [errorEmbed('Only the VC owner can respond to knock requests.')], ephemeral: true });
              }
              const allow = interaction.customId.startsWith('vc_knock_allow_');
              const targetId = interaction.customId.split('_').pop();
              if (allow && vc?.permissionOverwrites) {
                await vc.permissionOverwrites.edit(targetId, { Connect: true, ViewChannel: true });
              }
              return await interaction.update({
                embeds: [successEmbed(allow ? 'Access Granted' : 'Denied', `${allow ? 'Permitted' : 'Denied'} <@${targetId}>.`)],
                components: []
              });
            } catch {
              return;
            }
          }

          if (interaction.customId.startsWith('radio_')) {
            try {
              const { activeRadioSessions, RADIO_STATIONS, createHDAudioResource } = await import('../commands/Voice/radio.js');
              const action = interaction.customId.replace('radio_', '');
              const session = activeRadioSessions.get(interaction.guildId);

              if (action === 'stop') {
                if (session) {
                  try {
                    session.player.stop();
                    session.connection.destroy();
                    activeRadioSessions.delete(interaction.guildId);
                  } catch (e) {}
                }
                return await InteractionHelper.safeReply(interaction, {
                  content: '⏹️ Radio playback stopped and disconnected from voice channel.',
                  ephemeral: true
                });
              }

              const newStation = RADIO_STATIONS[action];
              if (newStation && session) {
                session.stationKey = action;
                session.station = newStation;
                const { resource, process: proc } = createHDAudioResource(newStation.url, session.volume || 0.8);
                session.currentResource = resource;
                session.ffmpegProcess = proc;
                session.player.play(resource);

                return await InteractionHelper.safeReply(interaction, {
                  content: `📻 Switched radio stream to **${newStation.name}**!`,
                  ephemeral: true
                });
              } else if (!session) {
                return await InteractionHelper.safeReply(interaction, {
                  content: '⚠️ No active radio stream. Start one with `/radio play`!',
                  ephemeral: true
                });
              }
            } catch (err) {
              logger.error('Radio button error:', err);
            }
            return;
          }

          if (interaction.customId.startsWith('shared_todo_')) {
            const parts = interaction.customId.split('_');
            const buttonType = parts.slice(0, 3).join('_');
            const listId = parts[3];
            const button = client.buttons.get(buttonType);

            if (button) {
              try {
                await button.execute(interaction, client, [listId]);
              } catch (error) {
                await handleInteractionError(interaction, error, withTraceContext({
                  type: 'button',
                  customId: interaction.customId,
                  handler: 'todo'
                }, interactionTraceContext));
              }
            } else {
              throw createError(
                `No button handler found for ${buttonType}`,
                ErrorTypes.CONFIGURATION,
                'This button is not available.',
                withTraceContext({ buttonType }, interactionTraceContext)
              );
            }
            return;
          }

          const [customId, ...args] = interaction.customId.split(':');
          const button = client.buttons.get(customId);

          if (!button) {
            if (!interaction.customId.includes(':')) {
              return;
            }

            throw createError(
              `No button handler found for ${customId}`,
              ErrorTypes.CONFIGURATION,
              'This button is not available.',
              withTraceContext({ customId }, interactionTraceContext)
            );
          }

          try {
            await button.execute(interaction, client, args);
          } catch (error) {
            await handleInteractionError(interaction, error, withTraceContext({
              type: 'button',
              customId: interaction.customId,
              handler: 'general'
            }, interactionTraceContext));
          }
        } else if (interaction.isStringSelectMenu()) {
          if (interaction.customId === 'help_dyn_cat' || interaction.customId === 'lb_switch') {
            try {
              if (interaction.customId === 'help_dyn_cat') await handleHelpSelect(interaction, client);
              else await handleLeaderboardSelect(interaction, client);
            } catch (error) {
              await handleInteractionError(interaction, error, withTraceContext({
                type: 'select_menu',
                customId: interaction.customId
              }, interactionTraceContext));
            }
            return;
          }

          const [customId, ...args] = interaction.customId.split(':');
          const selectMenu = client.selectMenus.get(customId);

          if (!selectMenu) {
            if (!interaction.customId.includes(':')) {
              // No registered handler and no ':' delimiter — this is an inline-collected
              // select menu (e.g. ticket_config_<guildId>, jointocreate_config_<id>).
              // Return silently so the existing MessageComponentCollector handles it.
              return;
            }

            throw createError(
              `No select menu handler found for ${customId}`,
              ErrorTypes.CONFIGURATION,
              'This select menu is not available.',
              withTraceContext({ customId }, interactionTraceContext)
            );
          }

          try {
            await selectMenu.execute(interaction, client, args);
          } catch (error) {
            await handleInteractionError(interaction, error, withTraceContext({
              type: 'select_menu',
              customId: interaction.customId
            }, interactionTraceContext));
          }
        } else if (interaction.isModalSubmit()) {
          if (interaction.customId.startsWith('app_modal_')) {
            try {
              await handleApplicationModal(interaction);
            } catch (error) {
              await handleInteractionError(interaction, error, withTraceContext({
                type: 'modal',
                customId: interaction.customId,
                handler: 'application'
              }, interactionTraceContext));
            }
            return;
          }

          if (interaction.customId.startsWith('app_review_')) {
            try {
              await handleApplicationReviewModal(interaction);
            } catch (error) {
              await handleInteractionError(interaction, error, withTraceContext({
                type: 'modal',
                customId: interaction.customId,
                handler: 'application_review'
              }, interactionTraceContext));
            }
            return;
          }

          if (interaction.customId.startsWith('jtc_')) {
            logger.debug(`Skipping modal handler lookup for inline-awaited modal: ${interaction.customId}`, {
              event: 'interaction.modal.inline_skipped',
              traceId: interactionTraceContext.traceId
            });
            return;
          }

          const [customId, ...args] = interaction.customId.split(':');
          const modal = client.modals.get(customId);

          if (!modal) {
            if (!interaction.customId.includes(':')) {
              // No registered handler and no ':' delimiter — this is an inline-awaited
              // modal (e.g. via awaitModalSubmit). Return silently so the caller handles it.
              return;
            }

            throw createError(
              `No modal handler found for ${customId}`,
              ErrorTypes.CONFIGURATION,
              'This form is not available.',
              withTraceContext({ customId }, interactionTraceContext)
            );
          }

          try {
            await modal.execute(interaction, client, args);
          } catch (error) {
            await handleInteractionError(interaction, error, withTraceContext({
              type: 'modal',
              customId: interaction.customId,
              handler: 'general'
            }, interactionTraceContext));
          }
        }
      } catch (error) {
        logger.error('Unhandled error in interactionCreate:', {
          event: 'interaction.unhandled_error',
          errorCode: 'INTERACTION_UNHANDLED_ERROR',
          error,
          traceId: interactionTraceContext.traceId,
          interactionId: interaction.id,
          guildId: interaction.guildId,
          userId: interaction.user?.id
        });

        try {
          const ephemeralErrorMessage = {
            embeds: [MessageTemplates.ERRORS.DATABASE_ERROR('processing your interaction')],
            flags: MessageFlags.Ephemeral
          };
          const editErrorMessage = {
            embeds: [MessageTemplates.ERRORS.DATABASE_ERROR('processing your interaction')]
          };

          if (interaction.deferred) {
            await interaction.editReply(editErrorMessage);
          } else if (interaction.replied) {
            await interaction.followUp(ephemeralErrorMessage);
          } else {
            await interaction.reply(ephemeralErrorMessage);
          }
        } catch (replyError) {
          logger.error('Failed to send fallback error response:', {
            event: 'interaction.error_response_failed',
            errorCode: 'INTERACTION_ERROR_RESPONSE_FAILED',
            error: replyError,
            traceId: interactionTraceContext.traceId
          });
        }
      }
    });
  }
};
