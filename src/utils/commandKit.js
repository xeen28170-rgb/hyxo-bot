'use strict';

/** Outils partagés par les commandes : nom tapé, réponses, listes paginées, droits de lecture. */

const { ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const EmbedHelper = require('./embedBuilder');
const Guild = require('../models/Guild');
const { insulte } = require('../config/insultes');
const { invalidateGuildSettings } = require('./guildSettings');

/** Nom réellement tapé (« antiban » pour l'alias +antiban), sans préfixe. */
function usedName(client, message) {
    const first = String(message.content || '').trim().split(/\s+/)[0] || '';
    const prefix = message.guildSettings?.prefix || client.prefix || '';
    const bare = prefix && first.startsWith(prefix) ? first.slice(prefix.length) : first.replace(/^[&=]/, '');
    return bare.toLowerCase();
}

const send = (message, embed) => message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
const ok = (message, text) => send(message, EmbedHelper.success(text));
const fail = (message, text) => send(message, EmbedHelper.error(text));
const info = (message, title, text, options) => send(message, EmbedHelper.info(title, String(text).length < 3900 ? text + insulte('INFO') : text, options));

async function setConfig(client, guildId, updates) {
    await Guild.updateOne({ guildId }, updates);
    invalidateGuildSettings(client, guildId);
}

/** Le membre peut-il lire ce salon ? À vérifier avant d'afficher le contenu d'un AUTRE salon. */
function canRead(member, channel) {
    const permissions = channel?.permissionsFor?.(member);
    return Boolean(permissions?.has(PermissionFlagsBits.ViewChannel) && permissions.has(PermissionFlagsBits.ReadMessageHistory));
}

function paginate(lines, perPage = 15, maxLength = 3500) {
    const pages = [];
    let current = [], length = 0;
    for (const raw of lines) {
        const line = String(raw).slice(0, maxLength);
        if (current.length && (current.length >= perPage || length + line.length > maxLength)) {
            pages.push(current.join('\n'));
            current = [];
            length = 0;
        }
        current.push(line);
        length += line.length + 1;
    }
    if (current.length) pages.push(current.join('\n'));
    return pages;
}

/** Liste avec boutons Précédent / Suivant (réservés à l'auteur de la commande). */
async function sendList(message, title, lines, { empty = 'Rien à afficher.', perPage = 15, raw = false } = {}) {
    if (!lines.length) return info(message, title, empty);
    const pages = paginate(lines, perPage);
    let page = 0;
    const payload = (disabled = false) => ({
        ...(raw ? { raw: true } : {}), // garde les emojis, retirés sinon des panneaux
        embeds: [EmbedHelper.info(`${title} (${lines.length})`, pages[page], pages.length > 1 ? { footer: `Page ${page + 1}/${pages.length}` } : {})],
        components: pages.length < 2 ? [] : [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('list_prev').setLabel('Précédent').setStyle(ButtonStyle.Secondary).setDisabled(disabled || page === 0),
            new ButtonBuilder().setCustomId('list_next').setLabel('Suivant').setStyle(ButtonStyle.Secondary).setDisabled(disabled || page === pages.length - 1),
        )],
        allowedMentions: { parse: [] },
    });
    const sent = await message.channel.send(payload());
    if (pages.length < 2 || typeof sent?.createMessageComponentCollector !== 'function') return sent;
    const collector = sent.createMessageComponentCollector({ time: 5 * 60_000 });
    collector.on('collect', async interaction => {
        if (interaction.user.id !== message.author.id) {
            await interaction.reply({ embeds: [EmbedHelper.error('Seul l\'auteur de la commande peut changer de page.')], flags: 64 }).catch(() => {});
            return;
        }
        page = Math.max(0, Math.min(pages.length - 1, page + (interaction.customId === 'list_next' ? 1 : -1)));
        await interaction.update(payload()).catch(() => {});
    });
    collector.on('end', () => sent.edit(payload(true)).catch(() => {}));
    return sent;
}

module.exports = { usedName, send, ok, fail, info, setConfig, canRead, paginate, sendList };
