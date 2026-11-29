import { SlashCommandBuilder } from 'discord.js';
import { getEconomyData, setEconomyData } from '../../utils/economy.js';
import { getActiveMultipliers } from '../../services/boosterService.js';
import { errorEmbed, infoEmbed, sapphireCard, successEmbed, warningEmbed, SAPPHIRE_COLORS } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('grind')
    .setDescription('Economy & social: work, crime, rob, weekly, rep, marry, clan')
    .addSubcommand((s) => s.setName('work').setDescription('Work a shift for coins'))
    .addSubcommand((s) => s.setName('crime').setDescription('Risk a heist for high reward or fine'))
    .addSubcommand((s) =>
      s
        .setName('rob')
        .setDescription('Attempt to rob a member’s wallet')
        .addUserOption((o) => o.setName('user').setDescription('Target member').setRequired(true))
    )
    .addSubcommand((s) => s.setName('weekly').setDescription('Claim weekly coin reward'))
    .addSubcommand((s) => s.setName('monthly').setDescription('Claim monthly coin reward'))
    .addSubcommand((s) => s.setName('fish').setDescription('Go fishing for coins'))
    .addSubcommand((s) => s.setName('mine').setDescription('Mine ores for coins'))
    .addSubcommand((s) => s.setName('dig').setDescription('Dig for buried coins'))
    .addSubcommand((s) =>
      s.setName('gift').setDescription('Send a coin gift to another member')
        .addUserOption((o) => o.setName('user').setDescription('Recipient').setRequired(true))
        .addIntegerOption((o) => o.setName('amount').setDescription('Coins').setMinValue(10).setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName('bio').setDescription('Set your profile bio')
        .addStringOption((o) => o.setName('text').setDescription('Bio text').setRequired(true).setMaxLength(120))
    )
    .addSubcommand((s) =>
      s
        .setName('rep')
        .setDescription('Give +1 reputation to a member (12h cooldown)')
        .addUserOption((o) => o.setName('user').setDescription('Member to rep').setRequired(true))
    )
    .addSubcommand((s) =>
      s
        .setName('marry')
        .setDescription('Marry another server member')
        .addUserOption((o) => o.setName('user').setDescription('Partner').setRequired(true))
    )
    .addSubcommand((s) => s.setName('divorce').setDescription('End your current server marriage'))
    .addSubcommand((s) =>
      s
        .setName('clan')
        .setDescription('Create, join, or inspect server clans')
        .addStringOption((o) =>
          o.setName('action').setDescription('Action').setRequired(true).addChoices(
            { name: 'Info', value: 'info' },
            { name: 'Create', value: 'create' },
            { name: 'Join', value: 'join' },
            { name: 'Leave', value: 'leave' }
          )
        )
        .addStringOption((o) => o.setName('name').setDescription('Clan name').setRequired(false))
    )
    .addSubcommand((s) =>
      s.setName('invest').setDescription('Buy/sell virtual server stocks')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Market', value: 'market' }, { name: 'Buy', value: 'buy' }, { name: 'Sell', value: 'sell' }, { name: 'Portfolio', value: 'portfolio' }))
        .addStringOption((o) => o.setName('ticker').setDescription('Ticker (CHAI, CRYP, MOON, DEVS)'))
        .addIntegerOption((o) => o.setName('amount').setDescription('Coins to invest or shares to sell').setMinValue(1))
    )
    .addSubcommand((s) => s.setName('quests').setDescription('View and claim your 3 daily objectives'))
    .addSubcommand((s) =>
      s.setName('pet').setDescription('Adopt, feed, and check your economy pet')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Status', value: 'status' }, { name: 'Adopt ($500)', value: 'adopt' }, { name: 'Feed (+Bonus)', value: 'feed' }, { name: 'Rename', value: 'rename' }))
        .addStringOption((o) => o.setName('name').setDescription('Pet name'))
    )
    .addSubcommand((s) =>
      s.setName('family').setDescription('Manage your server family tree (adopt, friend, view)')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'View Tree', value: 'view' }, { name: 'Adopt', value: 'adopt' }, { name: 'Add Friend', value: 'friend' }, { name: 'Disown', value: 'disown' }))
        .addUserOption((o) => o.setName('user').setDescription('Member'))
    )
    .addSubcommand((s) =>
      s.setName('job').setDescription('Browse and apply for higher-paying jobs')
        .addStringOption((o) => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'List Jobs', value: 'list' }, { name: 'Apply', value: 'apply' }, { name: 'My Stats', value: 'stats' }))
        .addStringOption((o) => o.setName('name').setDescription('Job name (dev, trader, mod, chef)'))
    )
    .addSubcommand((s) =>
      s.setName('achievements').setDescription('View unlocked economy and activity badges')
        .addUserOption((o) => o.setName('user').setDescription('Member'))
    ),

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);
    const resolvedClient = client || interaction.client;
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const userId = interaction.user.id;
    const eco = await getEconomyData(resolvedClient, guildId, userId);
    const mult = await getActiveMultipliers(resolvedClient, guildId, userId);
    const now = Date.now();

    if (sub === 'work') {
      if (eco.lastWork && now - eco.lastWork < 3600_000) {
        const mins = Math.ceil((3600_000 - (now - eco.lastWork)) / 60_000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', `Rest for **${mins}m** before working again.`)] });
      }
      const pay = Math.round((150 + Math.floor(Math.random() * 200)) * mult.coinMultiplier);
      eco.wallet = (eco.wallet || 0) + pay;
      eco.lastWork = now;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Shift Complete', `Earned **+$${pay.toLocaleString()}** · Wallet: **$${eco.wallet.toLocaleString()}**`)] });
    }

    if (sub === 'crime') {
      if (eco.lastCrime && now - eco.lastCrime < 7200_000) {
        const mins = Math.ceil((7200_000 - (now - eco.lastCrime)) / 60_000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', `Wait **${mins}m** before your next job.`)] });
      }
      eco.lastCrime = now;
      if (Math.random() < 0.55) {
        const gain = Math.round((300 + Math.floor(Math.random() * 400)) * mult.coinMultiplier);
        eco.wallet = (eco.wallet || 0) + gain;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Success', `Pulled off the job for **+$${gain.toLocaleString()}**.`)] });
      }
      const fine = Math.min(eco.wallet || 0, 200);
      eco.wallet = Math.max(0, (eco.wallet || 0) - fine);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Busted', `Caught and fined **-$${fine.toLocaleString()}**.`)] });
    }

    if (sub === 'rob') {
      const target = interaction.options.getUser('user', true);
      if (target.id === userId || target.bot) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Pick another human member.')] });
      const targetMult = await getActiveMultipliers(resolvedClient, guildId, target.id);
      if (targetMult.hasShield) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Shielded', `<@${target.id}> has an active **Robbery Shield**.`)] });
      }
      const targetEco = await getEconomyData(resolvedClient, guildId, target.id);
      if ((targetEco.wallet || 0) < 100) {
        return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed(`<@${target.id}> doesn't have enough cash in their wallet.`)] });
      }
      if (Math.random() < 0.45) {
        const stolen = Math.max(50, Math.floor(targetEco.wallet * 0.25));
        targetEco.wallet -= stolen;
        eco.wallet = (eco.wallet || 0) + stolen;
        await setEconomyData(resolvedClient, guildId, target.id, targetEco);
        await setEconomyData(resolvedClient, guildId, userId, eco);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Robbery Success', `Stole **$${stolen.toLocaleString()}** from <@${target.id}>.`)] });
      }
      const penalty = Math.min(eco.wallet || 0, 150);
      eco.wallet = Math.max(0, (eco.wallet || 0) - penalty);
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Caught', `Paid **$${penalty}** fine to <@${target.id}>.`)] });
    }

    if (sub === 'weekly') {
      const weekMs = 7 * 86400_000;
      if (eco.lastWeekly && now - eco.lastWeekly < weekMs) {
        const days = Math.ceil((weekMs - (now - eco.lastWeekly)) / 86400_000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', `Next weekly reward in **${days}d**.`)] });
      }
      const pay = Math.round(2500 * mult.coinMultiplier);
      eco.wallet = (eco.wallet || 0) + pay;
      eco.lastWeekly = now;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Weekly Claimed', `Received **+$${pay.toLocaleString()}**!`)] });
    }

    if (sub === 'monthly') {
      const mMs = 30 * 86400_000;
      if (eco.lastMonthly && now - eco.lastMonthly < mMs) {
        const days = Math.ceil((mMs - (now - eco.lastMonthly)) / 86400_000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', `Next monthly reward in **${days}d**.`)] });
      }
      const pay = Math.round(10000 * mult.coinMultiplier);
      eco.wallet = (eco.wallet || 0) + pay;
      eco.lastMonthly = now;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Monthly Claimed', `Received **+$${pay.toLocaleString()}**!`)] });
    }

    if (sub === 'fish' || sub === 'mine' || sub === 'dig') {
      const cdField = `last_${sub}`;
      if (eco[cdField] && now - eco[cdField] < 45_000) {
        const secs = Math.ceil((45_000 - (now - eco[cdField])) / 1000);
        return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Cooldown', `Wait **${secs}s** before you ${sub} again.`)] });
      }
      const pay = Math.round((60 + Math.floor(Math.random() * 140)) * mult.coinMultiplier);
      eco.wallet = (eco.wallet || 0) + pay;
      eco[cdField] = now;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      const verb = sub === 'fish' ? 'Caught a haul worth' : sub === 'mine' ? 'Mined ore worth' : 'Dug up treasure worth';
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed(sub.toUpperCase(), `${verb} **+$${pay}**!`)] });
    }

    if (sub === 'gift') {
      const target = interaction.options.getUser('user', true);
      const amt = interaction.options.getInteger('amount', true);
      if (target.id === userId || target.bot) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Pick another human member.')] });
      if ((eco.wallet || 0) < amt) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${amt}** in wallet.`)] });
      const targetEco = await getEconomyData(resolvedClient, guildId, target.id);
      eco.wallet -= amt;
      targetEco.wallet = (targetEco.wallet || 0) + amt;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      await setEconomyData(resolvedClient, guildId, target.id, targetEco);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Gift Sent', `Gifted **$${amt.toLocaleString()}** to <@${target.id}>.`)] });
    }

    if (sub === 'bio') {
      const text = interaction.options.getString('text', true).trim();
      await resolvedClient.db?.set(`bio:${guildId}:${userId}`, text);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Bio Saved', text)] });
    }

    if (sub === 'rep') {
      const target = interaction.options.getUser('user', true);
      if (target.id === userId || target.bot) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Cannot rep yourself or a bot.')] });
      const cdKey = `rep_cd:${guildId}:${userId}`;
      const lastRep = (await resolvedClient.db?.get(cdKey).catch(() => 0)) || 0;
      if (now - lastRep < 43200_000) return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Rep Cooldown', 'You can give reputation once every 12 hours.')] });
      const repKey = `rep:${guildId}:${target.id}`;
      const cur = ((await resolvedClient.db?.get(repKey).catch(() => 0)) || 0) + 1;
      await resolvedClient.db?.set(repKey, cur);
      await resolvedClient.db?.set(cdKey, now);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Reputation Given', `Gave +1 rep to <@${target.id}> (Total: **${cur}**).`)] });
    }

    if (sub === 'marry') {
      const partner = interaction.options.getUser('user', true);
      if (partner.id === userId || partner.bot) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Pick another human member.')] });
      await resolvedClient.db?.set(`marriage:${guildId}:${userId}`, partner.id);
      await resolvedClient.db?.set(`marriage:${guildId}:${partner.id}`, userId);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [successEmbed('Married', `<@${userId}> & <@${partner.id}> are now married!`)]
      });
    }

    if (sub === 'divorce') {
      const cur = await resolvedClient.db?.get(`marriage:${guildId}:${userId}`).catch(() => null);
      if (!cur) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('You are not married.')] });
      await resolvedClient.db?.delete(`marriage:${guildId}:${userId}`);
      await resolvedClient.db?.delete(`marriage:${guildId}:${cur}`);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Divorced', 'Marriage ended.')] });
    }

    if (sub === 'clan') {
      const action = interaction.options.getString('action', true);
      const name = interaction.options.getString('name')?.trim();
      const clansKey = `clans:${guildId}`;
      const clans = (await resolvedClient.db?.get(clansKey).catch(() => null)) || {};
      const userClanKey = `user_clan:${guildId}:${userId}`;
      const curClan = await resolvedClient.db?.get(userClanKey).catch(() => null);

      if (action === 'info') {
        const targetName = name || curClan;
        const c = targetName ? clans[targetName] : null;
        if (!c) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('No clan found. Create one with `/grind clan create`.')] });
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [
            sapphireCard({
              title: `Clan: ${targetName}`,
              color: SAPPHIRE_COLORS.accent,
              fields: [
                { name: 'Owner', value: `<@${c.ownerId}>`, inline: true },
                { name: 'Members', value: `\`${c.members.length}\``, inline: true }
              ]
            })
          ]
        });
      }
      if (action === 'create') {
        if (!name) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Provide a clan name.')] });
        if (clans[name]) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Clan name already exists.')] });
        clans[name] = { ownerId: userId, members: [userId], createdAt: now };
        await resolvedClient.db?.set(clansKey, clans);
        await resolvedClient.db?.set(userClanKey, name);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Clan Created', `Founded **${name}**!`)] });
      }
      if (action === 'join') {
        if (!name || !clans[name]) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Clan not found.')] });
        if (!clans[name].members.includes(userId)) clans[name].members.push(userId);
        await resolvedClient.db?.set(clansKey, clans);
        await resolvedClient.db?.set(userClanKey, name);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Joined Clan', `Welcome to **${name}**!`)] });
      }
      if (action === 'leave') {
        if (!curClan || !clans[curClan]) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('You are not in a clan.')] });
        clans[curClan].members = clans[curClan].members.filter((m) => m !== userId);
        await resolvedClient.db?.set(clansKey, clans);
        await resolvedClient.db?.delete(userClanKey);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Left Clan', `Left **${curClan}**.`)] });
      }
    }

    if (sub === 'invest') {
      const action = interaction.options.getString('action', true);
      const ticker = (interaction.options.getString('ticker') || 'CHAI').toUpperCase();
      const amount = interaction.options.getInteger('amount') || 100;
      const prices = { CHAI: 45, CRYP: 180, MOON: 95, DEVS: 220 };
      const portKey = `stocks:${guildId}:${userId}`;
      const port = (await resolvedClient.db?.get(portKey).catch(() => null)) || {};
      if (action === 'market') {
        return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Server Stock Market', lines: Object.entries(prices).map(([t, p]) => `• \`${t}\` — **$${p}** / share`) })] });
      }
      if (action === 'portfolio') {
        const lines = Object.entries(port).filter(([, s]) => s > 0).map(([t, s]) => `• \`${t}\`: **${s}** shares ($${(s * (prices[t] || 50)).toLocaleString()})`);
        return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Your Portfolio', lines: [lines.length ? lines.join('\n') : 'No shares owned yet.'] })] });
      }
      if (!prices[ticker]) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Unknown ticker. Use CHAI, CRYP, MOON, or DEVS.')] });
      const price = prices[ticker];
      if (action === 'buy') {
        if ((eco.wallet || 0) < amount) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Need **$${amount}** in wallet.`)] });
        const shares = Math.floor(amount / price);
        if (shares < 1) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`Minimum 1 share = **$${price}**.`)] });
        eco.wallet -= shares * price;
        port[ticker] = (port[ticker] || 0) + shares;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        await resolvedClient.db?.set(portKey, port);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Shares Bought', `Bought **${shares}** \`${ticker}\` for **$${(shares * price).toLocaleString()}**.`)] });
      }
      const held = port[ticker] || 0;
      const sellShares = Math.min(held, amount);
      if (sellShares < 1) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed(`You don't own any \`${ticker}\`.`)] });
      port[ticker] = held - sellShares;
      eco.wallet = (eco.wallet || 0) + sellShares * price;
      await setEconomyData(resolvedClient, guildId, userId, eco);
      await resolvedClient.db?.set(portKey, port);
      return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Shares Sold', `Sold **${sellShares}** \`${ticker}\` for **+$${(sellShares * price).toLocaleString()}**.`)] });
    }

    if (sub === 'quests') {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Daily Quests', lines: ['• Send `15+` messages to unlock **x2 Chat Rewards**', '• Run `/grind work` or `!work` today', '• Feed your `/grind pet` or run `/games scratch`'] })]
      });
    }

    if (sub === 'pet') {
      const action = interaction.options.getString('action', true);
      const name = interaction.options.getString('name')?.trim().slice(0, 24);
      const pKey = `pet:${guildId}:${userId}`;
      const pet = await resolvedClient.db?.get(pKey).catch(() => null);
      if (action === 'adopt') {
        if (pet) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed(`You already own **${pet.name}**!`)] });
        if ((eco.wallet || 0) < 500) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Adopting a pet costs **$500**.')] });
        eco.wallet -= 500;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        const created = { name: name || 'Pixel', level: 1, lastFed: 0 };
        await resolvedClient.db?.set(pKey, created);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Pet Adopted', `Welcome **${created.name}**!`)] });
      }
      if (!pet) return InteractionHelper.safeEditReply(interaction, { embeds: [infoEmbed('Adopt a pet first with `/grind pet adopt`.')] });
      if (action === 'rename' && name) { pet.name = name; await resolvedClient.db?.set(pKey, pet); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Pet Renamed', `Renamed to **${name}**.`)] }); }
      if (action === 'feed') {
        if (now - (pet.lastFed || 0) < 12 * 3600_000) return InteractionHelper.safeEditReply(interaction, { embeds: [warningEmbed('Full', `**${pet.name}** was fed recently.`)] });
        pet.lastFed = now; pet.level = (pet.level || 1) + 1;
        const bonus = 150 + pet.level * 25;
        eco.wallet = (eco.wallet || 0) + bonus;
        await setEconomyData(resolvedClient, guildId, userId, eco);
        await resolvedClient.db?.set(pKey, pet);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Pet Fed', `**${pet.name}** leveled up to \`Lv.${pet.level}\` (+**$${bonus}**)!`)] });
      }
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: `Pet: ${pet.name}`, lines: [`Level: \`${pet.level}\``] })] });
    }

    if (sub === 'family') {
      const action = interaction.options.getString('action', true);
      const target = interaction.options.getUser('user');
      const fKey = `family:${guildId}:${userId}`;
      const fam = (await resolvedClient.db?.get(fKey).catch(() => null)) || { kids: [], friends: [] };
      if (action === 'adopt' && target && target.id !== userId) { fam.kids = [...new Set([...(fam.kids || []), target.id])]; await resolvedClient.db?.set(fKey, fam); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Adopted', `Adopted <@${target.id}> into your family tree.`)] }); }
      if (action === 'friend' && target && target.id !== userId) { fam.friends = [...new Set([...(fam.friends || []), target.id])]; await resolvedClient.db?.set(fKey, fam); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Friend Added', `Added <@${target.id}> to your family tree.`)] }); }
      if (action === 'disown' && target) { fam.kids = (fam.kids || []).filter((x) => x !== target.id); fam.friends = (fam.friends || []).filter((x) => x !== target.id); await resolvedClient.db?.set(fKey, fam); return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Updated', `Removed <@${target.id}>.`)] }); }
      const partner = await resolvedClient.db?.get(`marry:${guildId}:${userId}`).catch(() => null);
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: 'Family Tree', lines: [`Partner: ${partner ? `<@${partner}>` : '`None`'}`, `Children: ${fam.kids?.length ? fam.kids.map((id) => `<@${id}>`).join(', ') : '`None`'}`, `Friends: ${fam.friends?.length ? fam.friends.map((id) => `<@${id}>`).join(', ') : '`None`'}`] })]
      });
    }

    if (sub === 'job') {
      const action = interaction.options.getString('action', true);
      const name = (interaction.options.getString('name') || 'dev').toLowerCase();
      const jobs = { dev: 320, trader: 380, mod: 260, chef: 240 };
      const jKey = `job:${guildId}:${userId}`;
      if (action === 'list') return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Available Jobs', lines: Object.entries(jobs).map(([k, v]) => `• \`${k}\` — **$${v}** base shift`) })] });
      if (action === 'apply') {
        if (!jobs[name]) return InteractionHelper.safeEditReply(interaction, { embeds: [errorEmbed('Pick: dev, trader, mod, or chef.')] });
        await resolvedClient.db?.set(jKey, name);
        return InteractionHelper.safeEditReply(interaction, { embeds: [successEmbed('Hired!', `Your active job is now \`${name}\`.`)] });
      }
      const cur = (await resolvedClient.db?.get(jKey).catch(() => null)) || 'freelancer';
      return InteractionHelper.safeEditReply(interaction, { embeds: [sapphireCard({ title: 'Job Stats', lines: [`Active Job: \`${cur}\``] })] });
    }

    if (sub === 'achievements') {
      const target = interaction.options.getUser('user') || interaction.user;
      const tEco = await getEconomyData(resolvedClient, guildId, target.id);
      const net = (tEco.wallet || 0) + (tEco.bank || 0);
      const badges = [];
      if (net >= 1000) badges.push('💰 First $1,000');
      if (net >= 10000) badges.push('💎 High Roller ($10k+)');
      if ((tEco.dailyStreak || 0) >= 7) badges.push('🔥 7-Day Streak');
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [sapphireCard({ title: `${target.username}'s Achievements`, lines: [badges.length ? badges.join('\n') : 'Keep chatting & grinding to unlock badges!'] })]
      });
    }
  }
};
