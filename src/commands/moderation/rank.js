'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { canManageRankRole } = require('../../utils/privateVoice');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail, sendList, setConfig } = require('../../utils/commandKit');

const RESERVED = new Set(['__proto__', 'constructor', 'prototype', 'list', 'create', 'delete', 'remove']);

module.exports = {
    name: 'rank',
    category: 'moderation',
    description: 'Attribue un rang (ensemble de rôles) à un membre',
    usage: '<membre> <rang> | remove <membre> <rang> | create <nom> <rôles> | delete <nom> | list',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const ranks = message.guildSettings?.config?.ranks || {};
        const sub = args[0]?.toLowerCase();
        const mentions = r => r.map(id => `<@&${id}>`).join(' ');
        if (!sub || sub === 'list') return sendList(message, 'Rangs', Object.entries(ranks).map(([name, roles]) => `**${name}** · ${mentions(roles)}`), { empty: 'Aucun rang. `+rank create <nom> <@rôles>` pour en créer un.' });

        if (sub === 'create' || sub === 'delete') {
            if (!message.member.permissions.has('ManageGuild')) return fail(message, 'Il faut la permission Gérer le serveur.');
            const name = args[1]?.toLowerCase();
            if (!name || !/^[\p{L}\p{N}_-]{1,24}$/u.test(name) || RESERVED.has(name)) return fail(message, 'Nom invalide : un seul mot, 24 caractères maximum.');
            const next = { ...ranks };
            if (sub === 'delete') {
                if (!Object.hasOwn(ranks, name)) return fail(message, 'Rang introuvable.');
                delete next[name];
            } else {
                const roles = args.slice(2).map(a => Helpers.resolveRole(message.guild, a)).filter(Boolean);
                if (!roles.length || roles.length > 10) return fail(message, 'Mentionne 1 à 10 rôles après le nom.');
                next[name] = roles.map(r => r.id);
            }
            await setConfig(client, message.guild.id, { 'config.ranks': next });
            return ok(message, sub === 'delete' ? `Rang **${name}** supprimé.` : `Rang **${name}** créé : ${mentions(next[name])}`);
        }

        const remove = sub === 'remove';
        const rest = remove ? args.slice(1) : args;
        const target = await modTarget(client, message, rest);
        if (!target) return;
        const name = rest[1]?.toLowerCase();
        if (!target.member || !name || !Object.hasOwn(ranks, name)) return fail(message, 'Rang introuvable. `+rank list` affiche les rangs.');
        const roles = ranks[name].map(id => message.guild.roles.cache.get(id)).filter(Boolean);
        // Même règle que +addrole : on ne donne pas un rôle au-dessus du sien ni un rôle Owner/WL.
        for (const role of roles) {
            if (!PermissionsHelper.canManageRole(message.member, role) || !await canManageRankRole(client, message.member, role, message.guildSettings)) return fail(message, `Tu ne peux pas gérer le rôle ${role.name}.`);
            if (!PermissionsHelper.botCanManageRole(message.guild, role)) return fail(message, `Mon rôle est trop bas pour gérer ${role.name}.`);
        }
        await target.member.roles[remove ? 'remove' : 'add'](roles, `Rang ${name} par ${message.author.tag}`);
        return ok(message, `Rang **${name}** ${remove ? 'retiré à' : 'donné à'} **${target.tag}**.`);
    },
};
