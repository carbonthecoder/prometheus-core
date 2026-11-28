export default [
  {
    name: 'ui_dismiss',
    async execute(interaction) {
      try {
        if (interaction.message?.deletable) {
          await interaction.message.delete();
        } else {
          await interaction.update({ components: [] });
        }
      } catch {
        await interaction.deferUpdate().catch(() => {});
      }
    }
  }
];
