'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { isRankRole } = require('../../utils/privateVoice');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'starting',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Définit le rôle de départ donné aux nouveaux membres',
    usage: '<@rôle> | off',
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const current = message.guildSettings?.welcome?.autorole;
        if (!args.length) return info(message, 'Rôle de départ', current ? `<@&${current}>` : 'Aucun rôle de départ.');
        if (args[0].toLowerCase() === 'off') {
            await setConfig(client, message.guild.id, { 'welcome.autorole': null });
            return ok(message, 'Rôle de départ retiré.');
        }
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        if (isRankRole(role, message.guildSettings) || !PermissionsHelper.isSafeSelfAssignableRole(role)) return fail(message, 'Ce rôle a des permissions sensibles : il ne peut pas être donné à tout le monde.');
        await setConfig(client, message.guild.id, { 'welcome.autorole': role.id });
        return ok(message, `<@&${role.id}> sera donné à chaque nouveau membre.`);
    },
};
