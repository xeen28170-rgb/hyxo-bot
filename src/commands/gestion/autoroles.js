'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { isRankRole } = require('../../utils/privateVoice');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');
const { parseSwitch, roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'autoroles',
    aliases: ['autorole'],
    category: 'gestion',
    helpCategory: 'server',
    description: 'Gère les rôles donnés à l\'arrivée',
    usage: '<add/remove> <@rôle> | list',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const { state, rest } = parseSwitch(message, args.filter(a => a.toLowerCase() !== 'list'));
        const roles = message.guildSettings?.welcome?.roles || [];
        if (!rest.length) return sendList(message, 'Rôles à l\'arrivée', [message.guildSettings?.welcome?.autorole, ...roles].filter(Boolean).map(id => `<@&${id}>`), { empty: 'Aucun rôle à l\'arrivée.' });
        const role = Helpers.resolveRole(message.guild, rest.join(' '));
        const add = state ?? !roles.includes(role?.id);
        const problem = await roleProblem(client, message, role);
        if (problem && (add || !role)) return fail(message, problem);
        if (add && (isRankRole(role, message.guildSettings) || !PermissionsHelper.isSafeSelfAssignableRole(role))) return fail(message, 'Ce rôle a des permissions sensibles : il ne peut pas être donné à tout le monde.');
        const next = roles.filter(id => id !== role.id);
        if (add) next.push(role.id);
        await setConfig(client, message.guild.id, { 'welcome.roles': next });
        return ok(message, `<@&${role.id}> ${add ? 'sera donné' : 'ne sera plus donné'} aux nouveaux membres.`);
    },
};
