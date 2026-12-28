'use strict';

const AntiraidService = require('../../services/antiraidService');
const { mapLimit } = require('../../utils/concurrency');
const { ok } = require('../../utils/commandKit');


module.exports = {
    name: 'derankall',
    category: 'moderation',
    description: 'Retire leurs rôles à tous les membres (sauf rôles protégés et personnes de confiance)',
    usage: '',
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles'],
    cooldown: 60,
    async run(client, message) {
        await message.guild.members.fetch();
        const settings = message.guildSettings;
        const top = message.guild.members.me.roles.highest.position;
        const kept = new Set([...(settings?.moderation?.noDerank || []), ...(settings?.welcome?.roles || []), settings?.welcome?.autorole, settings?.roles?.member].filter(Boolean));
        const targets = [];
        for (const member of message.guild.members.cache.values()) {
            if (member.user.bot || member.id === message.author.id || await AntiraidService.getTrustReason(client, message.guild, settings, member.id, member)) continue;
            const roles = member.roles.cache.filter(r => r.id !== message.guild.id && !r.managed && r.position < top && !kept.has(r.id) && !/membre|member/i.test(r.name));
            if (roles.size) targets.push({ member, roles });
        }
        if (!targets.length) return ok(message, 'Aucun rôle à retirer.');
        const results = await mapLimit(targets, t => t.member.roles.remove(t.roles, `Derankall par ${message.author.tag}`), 3);
        return ok(message, `**${results.filter(r => r.ok).length}/${results.length}** membre(s) derank.`);
    },
};
