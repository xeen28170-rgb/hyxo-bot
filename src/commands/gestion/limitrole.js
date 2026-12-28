'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'limitrole',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Limite le nombre de membres d\'un rôle',
    usage: '<@rôle> <nombre> | <@rôle> off | list',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const limits = message.guildSettings?.config?.roleLimits || {};
        if (!args.length || args[0].toLowerCase() === 'list') return sendList(message, 'Rôles limités', Object.entries(limits).map(([id, n]) => `<@&${id}> · ${message.guild.roles.cache.get(id)?.members.size ?? 0}/${n}`), { empty: 'Aucun rôle limité.' });
        const role = Helpers.resolveRole(message.guild, args.slice(0, -1).join(' '));
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        const off = args.at(-1).toLowerCase() === 'off';
        const limit = parseInt(args.at(-1), 10);
        if (!off && !(limit >= 1 && limit <= 100_000)) return fail(message, 'Indique un nombre, ou `off`.');
        const next = { ...limits };
        if (off) delete next[role.id];
        else next[role.id] = limit;
        await setConfig(client, message.guild.id, { 'config.roleLimits': next });
        return ok(message, off ? `<@&${role.id}> n'est plus limité.` : `<@&${role.id}> est limité à **${limit}** membre(s). Au-delà, je retire le rôle au dernier arrivé.`);
    },
};
