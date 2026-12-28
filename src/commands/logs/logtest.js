'use strict';

const { PermissionFlagsBits } = require('discord.js');
const EmbedHelper = require('../../utils/embedBuilder');
const LogConfig = require('../../utils/logConfig');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'logtest',
    category: 'logs',
    description: 'Vérifie chaque salon de logs et y envoie un message de test',
    usage: '[type]',
    permissions: ['ManageGuild'],
    cooldown: 15,
    async run(_client, message, args) {
        const { logs = {} } = message.guildSettings || {};
        const only = args[0] ? LogConfig.getLogEntry(args[0]) : null;
        if (args[0] && !only) return fail(message, 'Type de log inconnu.');
        const entries = (only ? [only] : LogConfig.ALL_LOG_ENTRIES).filter(e => only || logs[e.key]);
        const byChannel = new Map();
        for (const entry of entries) byChannel.set(logs[entry.key] || logs.channel, [...(byChannel.get(logs[entry.key] || logs.channel) || []), entry.label]);
        if (!only && logs.channel) byChannel.set(logs.channel, [...(byChannel.get(logs.channel) || []), 'Salon principal']);
        const lines = [`**Logs** · ${logs.enabled ? 'activés' : 'désactivés : rien n\'est envoyé, tape `+logs on`'}`];
        if (!byChannel.size) lines.push('Aucun salon configuré. Tape `+logs setup` pour tout créer.');
        const NEEDED = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks];
        for (const [id, labels] of byChannel) {
            const channel = id && message.guild.channels.cache.get(id);
            let state = 'aucun salon';
            if (id && !channel) state = 'salon supprimé';
            else if (channel && !channel.permissionsFor(message.guild.members.me)?.has(NEEDED)) state = 'permission manquante';
            else if (channel) state = await channel.send({ embeds: [EmbedHelper.info('Test des logs', labels.join(', ').slice(0, 1000))] }).then(() => 'reçu').catch(() => 'échec de l\'envoi');
            lines.push(`${id ? `<#${id}>` : '—'} · **${state}** · ${labels.join(', ')}`);
        }
        return info(message, 'Diagnostic des logs', lines.join('\n').slice(0, 3800));
    },
};
