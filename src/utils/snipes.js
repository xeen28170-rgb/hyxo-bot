'use strict';

const EmbedHelper = require('./embedBuilder');
const Helpers = require('./helpers');
const { canRead, fail } = require('./commandKit');

const HISTORY = 10;

function remember(client, kind, channelId, entry) {
    const key = `${kind}_${channelId}`;
    client.cache.set(key, [{ ...entry, timestamp: Date.now() }, ...(client.cache.get(key) || [])].slice(0, HISTORY));
}

/** Salon et numéro demandés. Un salon que l'auteur ne peut pas lire est refusé. */
async function snipeTarget(message, args) {
    const number = args.find(a => /^\d{1,2}$/.test(a));
    const name = args.filter(a => a !== number).join(' ');
    const channel = name ? Helpers.resolveChannel(message.guild, name) : message.channel;
    if (!channel) { await fail(message, 'Salon introuvable.'); return null; }
    if (channel.id !== message.channel.id && !canRead(message.member, channel)) { await fail(message, 'Tu n\'as pas accès à ce salon.'); return null; }
    return { channel, index: number ? parseInt(number, 10) : 1 };
}

async function showSnipe(client, message, args, kind, title) {
    const target = await snipeTarget(message, args);
    if (!target) return;
    const history = client.cache.get(`${kind}_${target.channel.id}`) || [];
    if (!history.length) return fail(message, 'Rien en mémoire pour ce salon.');
    const item = history[target.index - 1];
    if (!item) return fail(message, `Il n'y a que **${history.length}** élément(s) en mémoire.`);
    const text = item.after === undefined ? item.content || '*Sans texte*'
        : `**Avant**\n${String(item.content || '*vide*').slice(0, 1700)}\n\n**Après**\n${String(item.after || '*vide*').slice(0, 1700)}`;
    const embed = EmbedHelper.info(`${title} · ${item.author.tag}`, text, { footer: `${target.index}/${history.length}` }).setTimestamp(item.timestamp);
    return message.channel.send({ embeds: [embed], raw: true, allowedMentions: { parse: [] } });
}

module.exports = { remember, snipeTarget, showSnipe };
