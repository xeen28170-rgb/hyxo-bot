'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'discussion',
    aliases: ['autothread'],
    category: 'gestion',
    description: 'Mode discussion : ouvre un fil sous chaque message d\'un salon',
    usage: '<on/off> [salon]',
    permissions: ['ManageChannels'],
    botPermissions: ['CreatePublicThreads'],
    async run(client, message, args) {
        const state = args.find(a => ['on', 'off'].includes(a.toLowerCase()))?.toLowerCase();
        const name = args.filter(a => !['on', 'off'].includes(a.toLowerCase())).join(' ');
        const channel = name ? Helpers.resolveChannel(message.guild, name) : message.channel;
        const list = message.guildSettings?.config?.discussionChannels || [];
        if (!state) return info(message, 'Mode discussion', list.map(id => `<#${id}>`).join('\n') || 'Aucun salon.');
        if (!channel?.threads) return fail(message, 'Ce salon ne permet pas de créer des fils.');
        const next = list.filter(id => id !== channel.id);
        if (state === 'on') next.push(channel.id);
        await setConfig(client, message.guild.id, { 'config.discussionChannels': next });
        return ok(message, `Mode discussion ${state === 'on' ? 'activé' : 'désactivé'} dans <#${channel.id}>.`);
    },
};
