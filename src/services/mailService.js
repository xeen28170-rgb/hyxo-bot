'use strict';

/** Modmail : un membre écrit en privé au bot, le staff répond dans un salon du serveur. */

const { ChannelType, PermissionFlagsBits } = require('discord.js');
const { keyStore } = require('../models/KeyStore');
const { getGuildSettings } = require('../utils/guildSettings');
const { withKey } = require('../utils/keyedQueue');
const EmbedHelper = require('../utils/embedBuilder');
const Logger = require('../utils/logger');

const mails = keyStore('mails.json'); // salon → { userId, guildId, at }
const choices = new Map(); // membre → { guildIds, message, at }

const body = message => {
    const files = [...(message.attachments?.values?.() || [])].map(a => a.url);
    return [message.content, ...files].filter(Boolean).join('\n').slice(0, 1800);
};

const Mail = {
    get: channelId => mails.get(channelId),
    list: guildId => mails.entries().filter(([, m]) => m.guildId === guildId).map(([channelId, m]) => ({ channelId, ...m })),
    forget: channelId => mails.delete(channelId),

    async open(client, guild, user, by) {
        return withKey(`mail:${guild.id}:${user.id}`, async () => {
            const existing = this.list(guild.id).find(m => m.userId === user.id);
            if (existing && guild.channels.cache.has(existing.channelId)) return { channel: guild.channels.cache.get(existing.channelId), created: false };
            if (existing) mails.delete(existing.channelId);

            const settings = await getGuildSettings(client, guild.id);
            const access = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory];
            const staff = (settings.tickets?.supportRole || []).filter(id => guild.roles.cache.has(id));
            const parent = guild.channels.cache.get(settings.config?.modmailCategory)?.type === ChannelType.GuildCategory ? settings.config.modmailCategory : null;
            const channel = await guild.channels.create({
                name: `mail-${user.username}`.slice(0, 90), type: ChannelType.GuildText, parent, topic: `Modmail de ${user.username} (${user.id})`,
                permissionOverwrites: [
                    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: client.user.id, allow: [...access, PermissionFlagsBits.ManageChannels] },
                    ...staff.map(id => ({ id, allow: access })),
                    ...(by ? [{ id: by.id, allow: access }] : []),
                ],
            });
            mails.set(channel.id, { userId: user.id, guildId: guild.id, at: Date.now() });
            const prefix = settings.prefix || client.prefix;
            await channel.send({ embeds: [EmbedHelper.info(`Modmail · ${user.username}`, `Membre : <@${user.id}>\nÉcris ici pour lui répondre en privé. Un message qui commence par \`${prefix}\` ne lui est pas envoyé.\n\`${prefix}closemail\` pour fermer.`)], allowedMentions: { parse: [] } });
            const reception = guild.channels.cache.get(settings.config?.modmailChannel);
            await reception?.send?.({ embeds: [EmbedHelper.info('Nouveau mail', `<@${user.id}> · <#${channel.id}>`)], allowedMentions: { parse: [] } }).catch(() => {});
            return { channel, created: true };
        });
    },

    async deliver(client, guild, message) {
        const { channel, created } = await this.open(client, guild, message.author);
        await channel.send({ content: `**${message.author.username}** : ${body(message)}`, allowedMentions: { parse: [] }, raw: true });
        if (created) await message.channel.send({ embeds: [EmbedHelper.success(`Message transmis au staff de **${guild.name}**. Écris ici pour continuer la discussion.`)] });
        else await message.react('✅').catch(() => {});
    },

    /** @returns {Promise<boolean>} false si aucun serveur n'accepte les mails de cette personne */
    async onDM(client, message) {
        const user = message.author;
        const open = mails.entries().map(([channelId, m]) => ({ channelId, ...m })).filter(m => m.userId === user.id && client.guilds.cache.get(m.guildId)?.channels.cache.has(m.channelId));
        const pending = choices.get(user.id);
        if (pending) {
            choices.delete(user.id);
            const guild = Date.now() - pending.at < 5 * 60_000 && client.guilds.cache.get(pending.guildIds[parseInt(message.content, 10) - 1]);
            if (guild) return this.deliver(client, guild, pending.message).then(() => true);
        }
        if (open.length === 1) return this.deliver(client, client.guilds.cache.get(open[0].guildId), message).then(() => true);
        if (!body(message)) return true;

        const guilds = [];
        for (const guild of client.guilds.cache.values()) {
            const settings = await getGuildSettings(client, guild.id, { create: false });
            if (!settings?.config?.modmailChannel) continue;
            if (guild.members.cache.has(user.id) || await guild.members.fetch(user.id).catch(() => null)) guilds.push(guild);
        }
        if (!guilds.length) return false;
        if (guilds.length === 1) return this.deliver(client, guilds[0], message).then(() => true);
        const shown = guilds.slice(0, 20);
        choices.set(user.id, { guildIds: shown.map(g => g.id), message, at: Date.now() });
        await message.channel.send({ embeds: [EmbedHelper.info('À quel serveur veux-tu écrire ?', `${shown.map((g, i) => `**${i + 1}.** ${g.name}`).join('\n')}\n\nRéponds avec le numéro.`)] });
        return true;
    },

    /** Message du staff dans un salon de mail : envoyé en privé au membre. */
    async onStaffMessage(client, message, settings) {
        const mail = mails.get(message.channelId);
        if (!mail || !body(message) || message.content?.startsWith(settings.prefix || client.prefix) || message.content?.startsWith('&')) return;
        try {
            const user = await client.users.fetch(mail.userId);
            await user.send({ content: `**${message.guild.name}** · ${message.member?.displayName || message.author.username} : ${body(message)}`, allowedMentions: { parse: [] }, raw: true });
            await message.react('✅').catch(() => {});
        } catch {
            await message.channel.send({ embeds: [EmbedHelper.error('Message non envoyé : ce membre a fermé ses messages privés.')] });
        }
    },

    async close(client, guild, channelId, by) {
        const mail = mails.get(channelId);
        if (!mail) return false;
        mails.delete(channelId);
        await client.users.fetch(mail.userId).then(user => user.send({ embeds: [EmbedHelper.info('Discussion fermée', `Le staff de **${guild.name}** a fermé cette discussion. Écris-moi pour en ouvrir une nouvelle.`)] })).catch(() => {});
        setTimeout(() => guild.channels.cache.get(channelId)?.delete(`Mail fermé par ${by.username}`).catch(error => Logger.warn(`[Modmail] ${error.message}`)), 3_000).unref?.();
        return true;
    },
};

module.exports = Mail;
