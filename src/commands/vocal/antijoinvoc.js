'use strict';

const { ok, fail, info, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'antijoinvoc',
    category: 'vocal',
    description: 'Réserve les vocaux à la whitelist vocale et aux owners',
    usage: '<on/off>',
    permissions: ['ManageGuild'],
    botPermissions: ['MoveMembers'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const guard = message.guildSettings?.voiceGuard || {};
        if (!sub) return info(message, 'Anti-join vocal', `**État** · ${guard.antijoin ? 'activé' : 'désactivé'}\n**Whitelist vocale** · ${guard.whitelist?.length || 0} entrée(s)`);
        if (!['on', 'off'].includes(sub)) return fail(message, 'Utilise `on` ou `off`.');
        await setConfig(client, message.guild.id, { 'voiceGuard.antijoin': sub === 'on' });
        return ok(message, sub === 'on' ? 'Seuls la whitelist vocale (`+vwl`), la whitelist antiraid et les owners peuvent rejoindre un vocal.' : 'Tout le monde peut de nouveau rejoindre les vocaux.');
    },
};
