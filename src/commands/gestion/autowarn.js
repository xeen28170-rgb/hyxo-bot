'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'autowarn',
    category: 'gestion',
    description: 'Sanctionne automatiquement à partir d\'un nombre d\'avertissements',
    usage: '<nombre> <timeout/kick/ban/off> [durée] | list | clear',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const rules = message.guildSettings?.moderation?.autowarn || [];
        const sub = args[0]?.toLowerCase();
        if (!sub || sub === 'list') return info(message, 'Avertissements automatiques', rules.map(r => `**${r.count}** avertissements · ${r.action}${r.duration ? ` ${Helpers.formatDuration(r.duration)}` : ''}`).join('\n') || 'Aucune règle.');
        if (sub === 'off' || sub === 'clear') {
            await setConfig(client, message.guild.id, { 'moderation.autowarn': [] });
            return ok(message, 'Toutes les règles sont supprimées.');
        }
        const count = parseInt(sub, 10);
        const action = args[1]?.toLowerCase();
        if (!(count >= 1 && count <= 50)) return fail(message, 'Le nombre doit être entre 1 et 50.');
        const others = rules.filter(r => r.count !== count);
        if (action === 'off') {
            await setConfig(client, message.guild.id, { 'moderation.autowarn': others });
            return ok(message, `Règle des **${count}** avertissements supprimée.`);
        }
        if (!['timeout', 'kick', 'ban'].includes(action)) return fail(message, 'Sanctions possibles : `timeout`, `kick`, `ban` (ou `off`).');
        const duration = action === 'timeout' ? Helpers.parseDuration(args[2]) || 3_600_000 : null;
        if (duration > 28 * 86_400_000) return fail(message, 'Un timeout dure 28 jours maximum.');
        await setConfig(client, message.guild.id, { 'moderation.autowarn': [...others, { count, action, duration }].sort((a, b) => a.count - b.count) });
        return ok(message, `À **${count}** avertissements : **${action}**${duration ? ` de ${Helpers.formatDuration(duration)}` : ''}.`);
    },
};
