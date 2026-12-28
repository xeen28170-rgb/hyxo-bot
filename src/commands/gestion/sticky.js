'use strict';

const Helpers = require('../../utils/helpers');
const Extras = require('../../services/serverExtrasService');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'sticky',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Garde un message toujours en bas d\'un salon',
    usage: '[#salon] <message>',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const mentioned = /^<#\d+>$/.test(args[0] || '');
        const channel = mentioned ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        const text = (mentioned ? args.slice(1) : args).join(' ').trim();
        const stickies = message.guildSettings?.config?.stickies || {};
        if (!text) return sendList(message, 'Messages persistants', Object.entries(stickies).map(([id, t]) => `<#${id}> · ${t.slice(0, 80)}`), { empty: 'Aucun message persistant.' });
        if (!channel?.isTextBased?.() || !channel.permissionsFor(message.member)?.has(['ViewChannel', 'SendMessages'])) return fail(message, 'Tu ne peux pas écrire dans ce salon.');
        await setConfig(client, message.guild.id, { 'config.stickies': { ...stickies, [channel.id]: text.slice(0, 2000) } });
        await Extras.postSticky(channel);
        return channel.id === message.channel.id ? null : ok(message, `Message persistant placé dans <#${channel.id}>.`);
    },
};
