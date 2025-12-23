import 'dotenv/config';
import { Client, GatewayIntentBits, Events, EmbedBuilder } from 'discord.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Quota structure
// { username: { guarded: number, attended: number, unit: number, academy: number, afsf: number } }
const quota = new Map();

// Staff rank prefixes
const STAFF_PREFIXES = ['[SPC-II]', '[SPC-I]', '[SHS]'];

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'event-log') return;

  const rawUsername = interaction.options.getString('username');
  const username = rawUsername.trim().toLowerCase();
  const rank = interaction.options.getString('rank');
  const eventType = interaction.options.getString('event_type'); // guarded, attended, hosted
  const hostedType = interaction.options.getString('hosted_type'); // academy, unit, afsf, na_enlisted
  const eventName = interaction.options.getString('event_name');
  const proof = interaction.options.getAttachment('proof');

  const isStaff = STAFF_PREFIXES.some(p => rank.startsWith(p));

  // Initialize quota if missing
  if (!quota.has(username)) {
    quota.set(username, { guarded: 0, attended: 0, unit: 0, academy: 0, afsf: 0 });
  }

  const userQuota = quota.get(username);

  // Increment quota
  if (!isStaff) {
    if (eventType === 'guarded') userQuota.guarded++;
    if (eventType === 'attended') userQuota.attended++;
  } else {
    // Only increment hosted type if staff
    if (hostedType === 'unit') userQuota.unit++;
    if (hostedType === 'academy') userQuota.academy++;
    if (hostedType === 'afsf') userQuota.afsf++;
  }

  // Determine log channel
  const logChannelId = isStaff
    ? process.env.STAFF_CHANNEL_ID
    : process.env.ENLISTED_CHANNEL_ID;

  // Build log embed
  const embed = new EmbedBuilder()
    .setTitle('AFSF Event Log')
    .addFields(
      { name: 'Name', value: rawUsername, inline: true },
      { name: 'Rank', value: rank, inline: true },
      { name: 'Event Type', value: eventType, inline: true },
      { name: 'Hosted Type', value: hostedType, inline: true },
      { name: 'Event Name', value: eventName, inline: false }
    )
    .setImage(proof.url)
    .setTimestamp();

  // Send to log channel
  const logChannel = interaction.guild.channels.cache.get(logChannelId);
  if (logChannel) await logChannel.send({ embeds: [embed] });

  // Update quota channel with role mention
  const quotaEmbed = new EmbedBuilder()
    .setTitle('Quota Update')
    .addFields(
      { name: 'Name', value: rawUsername, inline: true },
      {
        name: 'Enlisted Quota',
        value: `Guarded: ${userQuota.guarded}/2\nAttended: ${userQuota.attended}/1`,
        inline: true
      },
      {
        name: 'Staff Quota',
        value: `Unit: ${userQuota.unit}/2\nAcademy: ${userQuota.academy}/1\nAFSF: ${userQuota.afsf}/1`,
        inline: true
      }
    )
    .setTimestamp();

  const quotaChannel = interaction.guild.channels.cache.get(process.env.QUOTA_CHANNEL_ID);
  if (quotaChannel) {
    await quotaChannel.send({
      content: `<@&${process.env.IAT_ROLE_ID}>`,
      embeds: [quotaEmbed]
    });
  }

  // Check if quota complete
  const enlistedComplete = userQuota.guarded >= 2 && userQuota.attended >= 1;
  const staffComplete = userQuota.unit >= 2 && userQuota.academy >= 1 && userQuota.afsf >= 1;

  if ((isStaff && staffComplete) || (!isStaff && enlistedComplete)) {
    if (quotaChannel) {
      await quotaChannel.send({
        content: `**Quota Completion**\nName: ${rawUsername}\nRequesting quota completion for: AFSF\n<@&${process.env.IAT_ROLE_ID}>`
      });
    }
    // Reset quota for this user
    quota.set(username, { guarded: 0, attended: 0, unit: 0, academy: 0, afsf: 0 });
  }

  // Reply to user
  await interaction.reply({ content: 'Event logged successfully!', ephemeral: true });
});

client.login(process.env.BOT_TOKEN);
