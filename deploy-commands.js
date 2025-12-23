import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import 'dotenv/config'; // loads .env automatically

const commands = [
  new SlashCommandBuilder()
    .setName('event-log')
    .setDescription('Log an event for quota tracking')

    // Free text: username
    .addStringOption(option =>
      option.setName('username')
        .setDescription('Your Roblox username')
        .setRequired(true)
    )

    // Rank dropdown
    .addStringOption(option =>
      option.setName('rank')
        .setDescription('Select your rank')
        .setRequired(true)
        .addChoices(
          { name: '[JD]', value: '[JD]' },
          { name: '[SD]', value: '[SD]' },
          { name: '[HD]', value: '[HD]' },
          { name: '[CD]', value: '[CD]' },
          { name: '[SPC-II]', value: '[SPC-II]' },
          { name: '[SPC-I]', value: '[SPC-I]' },
          { name: '[SHS]', value: '[SHS]' },
        )
    )

    // Event type dropdown
    .addStringOption(option =>
      option.setName('event_type')
        .setDescription('Event type')
        .setRequired(true)
        .addChoices(
          { name: 'Guarded Event', value: 'guarded' },
          { name: 'Attended Event', value: 'attended' },
          { name: 'Hosted Event', value: 'hosted' }
        )
    )

    // Hosted type dropdown
    .addStringOption(option =>
      option.setName('hosted_type')
        .setDescription('Hosted event type')
        .setRequired(true)
        .addChoices(
          { name: 'Academy', value: 'academy' },
          { name: 'Unit', value: 'unit' },
          { name: 'AFSF', value: 'afsf' },
          { name: 'N/A - Enlisted', value: 'na_enlisted' }
        )
    )

    // Free text: event name/description
    .addStringOption(option =>
      option.setName('event_name')
        .setDescription('Event name/description')
        .setRequired(true)
    )

    // Attachment: proof image
    .addAttachmentOption(option =>
      option.setName('proof')
        .setDescription('Upload proof image')
        .setRequired(true)
    )
    .toJSON()
];

const rest = new REST({ version: '10' }).setToken(process.env.BOT_TOKEN);

(async () => {
  try {
    console.log('Refreshing application (/) commands...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('Slash commands successfully reloaded.');
  } catch (error) {
    console.error(error);
  }
})();
