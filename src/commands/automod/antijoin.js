'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'antijoin',
    category: 'automod',
    helpCategory: 'vocal',
    description: 'Gère la liste des salons vocaux interdits (sauf whitelist et owners).',
    usage: '<add/remove> <salon> | list | clear',
    permissions: ['ManageGuild'],
    botPermissions: ['MoveMembers'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase() || 'list';
        const list = message.guildSettings?.voiceGuard?.channels || [];
        if (sub === 'list') return sendList(message, 'Vocaux interdits', list.map(id => `<#${id}>`), { empty: 'Aucun salon vocal interdit.' });
        if (sub === 'clear') {
            await setConfig(client, message.guild.id, { 'voiceGuard.channels': [] });
            return ok(message, 'Plus aucun salon vocal interdit.');
        }
        if (!['add', 'remove', 'del'].includes(sub)) return fail(message, 'Utilise `add`, `remove`, `list` ou `clear`.');
        const channel = args[1] ? Helpers.resolveChannel(message.guild, args.slice(1).join(' ')) : message.member.voice.channel;
        if (!channel?.isVoiceBased?.()) return fail(message, 'Salon vocal introuvable.');
        const next = list.filter(id => id !== channel.id);
        if (sub === 'add') next.push(channel.id);
        await setConfig(client, message.guild.id, { 'voiceGuard.channels': next });
        return ok(message, `<#${channel.id}> est ${sub === 'add' ? 'maintenant interdit' : 'de nouveau autorisé'}.`);
    },
};
