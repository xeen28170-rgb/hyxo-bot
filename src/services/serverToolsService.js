'use strict';

/**
 * Petites fonctions de serveur : compteur de messages, réactions sur mots, mode discussion,
 * starboard, pseudos verrouillés, prison à durée.
 */

const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { keyStore } = require('../models/KeyStore');
const { getGuildSettings } = require('../utils/guildSettings');
const { withKey } = require('../utils/keyedQueue');
const Logger = require('../utils/logger');

const messageCounts = keyStore('message_counts.json', 60_000);
const starPosts = keyStore('starboard.json');
const prisonTimers = keyStore('prison_timers.json');

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (content, word) => new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(word)}($|[^\\p{L}\\p{N}])`, 'iu').test(content);

const ServerTools = {
    messageCount: (guildId, userId) => messageCounts.get(`${guildId}:${userId}`) || 0,

    async onMessage(message, settings) {
        const key = `${message.guild.id}:${message.author.id}`;
        messageCounts.set(key, (messageCounts.get(key) || 0) + 1);

        const content = message.content || '';
        for (const { word, emoji } of settings.config?.wordReacts || []) {
            if (hasWord(content, word)) await message.react(emoji).catch(() => {});
        }

        const isCommand = settings.prefix && content.startsWith(settings.prefix);
        if (!isCommand && settings.config?.discussionChannels?.includes(message.channelId)
            && !message.hasThread && !message.system && message.channel.threads) {
            const name = content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
            await message.startThread({ name: name || `Discussion de ${message.author.username}`, reason: 'Mode discussion' })
                .then(thread => settings.config.threadMessage && thread.send({ content: settings.config.threadMessage.slice(0, 2000), allowedMentions: { parse: [] }, raw: true }))
                .catch(error => Logger.warn(`[Discussion] ${error.message}`));
        }
    },

    async onReaction(client, reaction) {
        if (reaction.emoji?.name !== '⭐') return;
        const message = reaction.message.partial ? await reaction.message.fetch().catch(() => null) : reaction.message;
        if (!message?.guild) return;
        const settings = await getGuildSettings(client, message.guild.id, { create: false });
        const config = settings?.config?.starboard;
        if (!config?.channelId || message.channelId === config.channelId) return;
        const board = message.guild.channels.cache.get(config.channelId);
        if (!board?.isTextBased?.()) return;

        // Ne jamais recopier un message d'un salon privé ou NSFW dans un salon plus ouvert.
        const everyone = message.guild.roles.everyone;
        const sees = channel => Boolean(channel.permissionsFor?.(everyone)?.has(PermissionFlagsBits.ViewChannel));
        if ((sees(board) && !sees(message.channel)) || (message.channel.nsfw && !board.nsfw)) return;

        await withKey(`star:${message.id}`, async () => {
            const full = reaction.partial ? await reaction.fetch().catch(() => reaction) : reaction;
            const count = full.count || 0;
            const known = starPosts.get(message.id);
            if (!known && count < (config.count || 3)) return;

            const image = message.attachments.find(a => a.contentType?.startsWith('image/'))?.url;
            const embed = new EmbedBuilder()
                .setColor(0xF4B63F)
                .setAuthor({ name: message.author.username, iconURL: message.author.displayAvatarURL() })
                .setDescription(`${(message.content || '').slice(0, 3500)}\n\n[Voir le message](${message.url})`.trim())
                .setFooter({ text: `${count} étoile${count > 1 ? 's' : ''}` })
                .setTimestamp(message.createdAt);
            if (image) embed.setImage(image);
            const payload = { embeds: [embed], allowedMentions: { parse: [] } };

            const existing = known ? await board.messages.fetch(known).catch(() => null) : null;
            if (existing) await existing.edit(payload);
            else if (!known) starPosts.set(message.id, (await board.send(payload)).id);
        });
    },

    async enforceNick(member, settings) {
        const locked = settings?.config?.lockedNames?.[member.id];
        if (!locked || member.nickname === locked) return;
        await member.setNickname(locked, 'Pseudo verrouillé (+lockname)').catch(() => {});
    },

    setPrisonTimer(guildId, userId, duration) {
        const key = `${guildId}:${userId}`;
        if (duration) prisonTimers.set(key, Date.now() + duration);
        else prisonTimers.delete(key);
    },

    /** Appelé chaque minute : libère les prisonniers dont la durée est écoulée. */
    async processPrison(client) {
        const PrisonService = require('./prisonService');
        for (const [key, until] of prisonTimers.entries()) {
            if (until > Date.now()) continue;
            const [guildId, userId] = key.split(':');
            const guild = client.guilds.cache.get(guildId);
            if (!guild) continue;
            const member = await guild.members.fetch(userId).catch(error => (error.code === 10007 ? null : undefined));
            if (member === undefined) continue; // erreur réseau : nouvel essai dans une minute
            try {
                // Parti du serveur : on garde l'échéance, il sera libéré à son retour.
                if (!member) continue;
                await PrisonService.release(client, guild, member, 'Durée de prison écoulée');
                prisonTimers.delete(key);
            } catch (error) {
                Logger.error(`[Prison] Libération automatique ${key}:`, { message: error.message });
            }
        }
    },
};

module.exports = ServerTools;
