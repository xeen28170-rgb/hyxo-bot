'use strict';

const SecurityPanel = require('../../utils/securityPanel');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'bypass',
    category: 'automod',
    description: 'Choisit si la whitelist contourne chaque protection antiraid.',
    usage: '[protection] | set <protection|all> <owner/wl> | reset',
    serverOwnerOnly: true,
    async run(client, message, args) {
        const bypass = message.guildSettings?.antiraid?.bypass || {};
        const label = m => `**${m.label}** · ${bypass[m.id] === 'owner' ? 'Owners seulement' : 'Owners + whitelist'}`;
        const sub = args[0]?.toLowerCase();

        if (!sub) return info(message, 'Bypass antiraid', SecurityPanel.SECURITY_MODULES.map(label).join('\n'), { footer: '+bypass set <protection> <owner/wl>' });
        if (sub === 'reset') {
            await setConfig(client, message.guild.id, { 'antiraid.bypass': {} });
            return ok(message, 'La whitelist contourne de nouveau toutes les protections.');
        }
        if (sub === 'set') {
            const level = args[2]?.toLowerCase();
            const all = args[1]?.toLowerCase() === 'all';
            const m = SecurityPanel.resolveModule(args[1]);
            if ((!m && !all) || !['owner', 'wl'].includes(level)) return fail(message, 'Indique une protection et `owner` ou `wl`.');
            const next = { ...bypass };
            for (const target of all ? SecurityPanel.SECURITY_MODULES : [m]) next[target.id] = level;
            await setConfig(client, message.guild.id, { 'antiraid.bypass': next });
            return ok(message, `${all ? 'Toutes les protections' : m.label} : contournable par ${level === 'owner' ? '**les owners seulement**' : '**les owners et la whitelist**'}.`);
        }
        const m = SecurityPanel.resolveModule(sub);
        return m ? info(message, 'Bypass antiraid', label(m)) : fail(message, 'Protection inconnue.');
    },
};
