'use strict';

/** AFK, messages persistants, réponses automatiques, ping fantôme à l'arrivée, stickers bloqués. */

const EmbedHelper = require('../utils/embedBuilder');
const Helpers = require('../utils/helpers');
const { keyStore } = require('../models/KeyStore');
const { withKey } = require('../utils/keyedQueue');

const afk = keyStore('afk.json');
const stickyPosts = keyStore('sticky_posts.json');
const stickyTimers = new Map();
const replyCooldown = new Map();

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (content, word) => new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(word)}($|[^\\p{L}\\p{N}])`, 'iu').test(content);
const later = (sent, ms) => setTimeout(() => sent?.delete?.().catch(() => {}), ms).unref?.();

const Extras = {
    getAfk: (guildId, userId) => afk.get(`${guildId}:${userId}`),
    setAfk: (guildId, userId, reason) => afk.set(`${guildId}:${userId}`, { reason, at: Date.now() }),
    clearAfk: (guildId, userId) => afk.delete(`${guildId}:${userId}`),

    async onMessage(message, settings) {
        const { guild, author } = message;
        // Lu avant toute attente : la commande +afk de ce même message ne doit pas être annulée.
        const wasAfk = this.getAfk(guild.id, author.id);
        if (wasAfk) this.clearAfk(guild.id, author.id);

        if (message.stickers?.size && settings.config?.memberBlocks?.sticker?.includes(author.id)) {
            await message.delete().catch(() => {});
            return;
        }
        this.scheduleSticky(message.channel, settings);

        const say = async (title, text) => later(await message.channel.send({ embeds: [EmbedHelper.info(title, text)], allowedMentions: { parse: [] } }).catch(() => null), 10_000);
        if (wasAfk) await say('AFK', `<@${author.id}> est de retour (absent depuis ${Helpers.discordTimestamp(wasAfk.at, 'R')}).`);
        const away = [...(message.mentions?.users?.keys?.() || [])].slice(0, 3).map(id => [id, this.getAfk(guild.id, id)]).filter(([, data]) => data);
        if (away.length) await say('AFK', away.map(([id, data]) => `<@${id}> est absent ${Helpers.discordTimestamp(data.at, 'R')} : ${data.reason}`).join('\n'));

        const content = message.content || '';
        if (settings.prefix && content.startsWith(settings.prefix)) return;
        const match = (settings.config?.autoReplies || []).find(entry => hasWord(content, entry.word));
        if (!match) return;
        const key = `${message.channelId}:${match.word}`;
        if (Date.now() - (replyCooldown.get(key) || 0) < 5_000) return;
        if (replyCooldown.size > 500) replyCooldown.clear();
        replyCooldown.set(key, Date.now());
        await message.channel.send({ content: match.reply.slice(0, 2000), allowedMentions: { parse: [] }, raw: true }).catch(() => {});
    },

    /** Replace le message persistant en bas du salon, 4 s après le dernier message. */
    scheduleSticky(channel, settings) {
        const text = settings.config?.stickies?.[channel.id];
        if (!text || stickyTimers.has(channel.id)) return;
        const timer = setTimeout(() => {
            stickyTimers.delete(channel.id);
            void this.postSticky(channel).catch(() => {});
        }, 4_000);
        timer.unref?.();
        stickyTimers.set(channel.id, timer);
    },
    async postSticky(channel) {
        return withKey(`sticky:${channel.id}`, async () => {
            const { getGuildSettings } = require('../utils/guildSettings');
            const settings = await getGuildSettings(channel.client, channel.guild.id, { create: false });
            const text = settings?.config?.stickies?.[channel.id];
            const previous = stickyPosts.get(channel.id);
            if (previous) await channel.messages.delete(previous).catch(() => {});
            stickyPosts.delete(channel.id);
            if (!text) return;
            const sent = await channel.send({ content: text, allowedMentions: { parse: [] }, raw: true });
            stickyPosts.set(channel.id, sent.id);
        });
    },

    /** Mentionne le nouveau membre dans les salons choisis, puis efface la mention. */
    async onJoin(member, settings) {
        await Promise.all((settings?.config?.ghostpingChannels || []).slice(0, 5).map(async id => {
            const sent = await member.guild.channels.cache.get(id)?.send?.({ content: `<@${member.id}>`, allowedMentions: { users: [member.id] } }).catch(() => null);
            await sent?.delete().catch(() => {});
        }));
    },
};

module.exports = Extras;
