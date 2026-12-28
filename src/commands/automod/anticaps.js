'use strict';

const { ok, fail, setConfig, info } = require('../../utils/commandKit');

module.exports = {
    name: 'anticaps',
    category: 'automod',
    description: 'Supprime les messages écrits en majuscules au-delà d\'un pourcentage.',
    usage: '<on/off> | <pourcentage>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const current = message.guildSettings?.automod?.anticaps || {};
        if (!sub) return info(message, 'Anti-Caps', `**État** · ${current.enabled ? 'activé' : 'désactivé'}\n**Seuil** · ${current.percent || 70} % de majuscules (10 lettres minimum)`);
        if (['on', 'off'].includes(sub)) {
            await setConfig(client, message.guild.id, { 'automod.anticaps.enabled': sub === 'on' });
            return ok(message, `Anti-Caps **${sub === 'on' ? 'activé' : 'désactivé'}**.`);
        }
        const percent = parseInt(sub, 10);
        if (!(percent >= 30 && percent <= 100)) return fail(message, 'Le pourcentage doit être entre 30 et 100.');
        await setConfig(client, message.guild.id, { 'automod.anticaps.percent': percent, 'automod.anticaps.enabled': true });
        return ok(message, `Anti-Caps activé à partir de **${percent} %** de majuscules.`);
    },
};
