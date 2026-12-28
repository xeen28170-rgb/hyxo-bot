'use strict';

const AntiraidService = require('../../services/antiraidService');
const { ok, fail, setConfig, info } = require('../../utils/commandKit');

module.exports = {
    name: 'creation',
    aliases: ['creationlimit', 'limite', 'antinewaccount', 'anticompterecent'],
    category: 'automod',
    description: 'Expulse les comptes Discord trop récents à leur arrivée.',
    usage: '<durée | nombre de jours | on | off>',
    permissions: ['Administrator'],
    botPermissions: ['KickMembers'],
    async run(client, message, args) {
        const current = message.guildSettings?.antiraid?.creationLimit;
        const values = args.map(a => a.toLowerCase()).filter(a => a !== 'limit');
        const value = values[0];
        if (!value) return info(message, 'Comptes récents', current ? `Les comptes de moins de **${current}** sont expulsés.` : 'Protection désactivée.');
        if (value === 'off') {
            await setConfig(client, message.guild.id, { 'antiraid.creationLimit': null });
            return ok(message, 'Protection contre les comptes récents **désactivée**.');
        }
        const limit = value === 'on' ? current || '7d' : /^\d+$/.test(value) ? `${value}d` : value.replace(/j$/, 'd');
        const ms = AntiraidService.parseDuration(limit);
        if (!ms || ms > 365 * 86_400_000) return fail(message, 'Durée invalide (365 jours maximum). Exemples : `7`, `12h`, `2w`.');
        await setConfig(client, message.guild.id, { 'antiraid.creationLimit': limit });
        return ok(message, `Les comptes créés il y a moins de **${limit}** seront expulsés à leur arrivée.`);
    },
};
