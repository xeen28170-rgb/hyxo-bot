'use strict';

const Helpers = require('../../utils/helpers');
const RoleTools = require('../../services/roleToolsService');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'rolemenu',
    category: 'config',
    helpCategory: 'server',
    description: 'Menu où les membres choisissent leurs rôles',
    usage: '<add/remove> <@rôle> | send [#salon] | list',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const roles = message.guildSettings?.config?.roleMenu || [];
        if (!sub || sub === 'list') return sendList(message, 'Menu des rôles', roles.map(id => `<@&${id}>`), { empty: 'Menu vide. Ajoute un rôle avec `+rolemenu add @rôle`, puis envoie-le avec `+rolemenu send #salon`.' });
        if (sub === 'send') {
            const channel = args[1] ? Helpers.resolveChannel(message.guild, args[1]) : message.channel;
            const menu = RoleTools.menu(message.guild, message.guildSettings);
            if (!menu) return fail(message, 'Le menu est vide. Ajoute un rôle avec `+rolemenu add @rôle`.');
            if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
            await channel.send(menu);
            return channel.id === message.channel.id ? null : ok(message, `Menu envoyé dans <#${channel.id}>.`);
        }
        if (!['add', 'remove', 'del'].includes(sub)) return fail(message, 'Utilise `add`, `remove`, `send` ou `list`.');
        const role = Helpers.resolveRole(message.guild, args.slice(1).join(' '));
        if (!role) return fail(message, 'Rôle introuvable.');
        const next = roles.filter(id => id !== role.id);
        if (sub === 'add') {
            const problem = await roleProblem(client, message, role);
            if (problem) return fail(message, problem);
            if (!RoleTools.givable(role, message.guildSettings)) return fail(message, 'Ce rôle est protégé ou a des permissions sensibles : il ne peut pas être donné librement.');
            if (next.length >= 25) return fail(message, 'Discord limite un menu à 25 rôles.');
            next.push(role.id);
        }
        await setConfig(client, message.guild.id, { 'config.roleMenu': next });
        return ok(message, `<@&${role.id}> ${sub === 'add' ? 'ajouté au' : 'retiré du'} menu. Renvoie-le avec \`+rolemenu send\`.`);
    },
};
