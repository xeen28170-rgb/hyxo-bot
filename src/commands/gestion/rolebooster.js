'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { mapLimit } = require('../../utils/concurrency');
const { isRankRole } = require('../../utils/privateVoice');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'rolebooster',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Rôle donné aux boosters, retiré à la fin du boost',
    usage: '<@rôle> | off',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const current = message.guildSettings?.boostMessage?.role;
        if (!args.length) return info(message, 'Rôle booster', current ? `<@&${current}>` : 'Aucun rôle. Discord donne déjà son propre rôle « Booster ».');
        if (args[0].toLowerCase() === 'off') {
            await setConfig(client, message.guild.id, { 'boostMessage.role': null });
            return ok(message, 'Rôle booster retiré.');
        }
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        if (isRankRole(role, message.guildSettings) || !PermissionsHelper.isSafeSelfAssignableRole(role)) return fail(message, 'Ce rôle a des permissions sensibles : choisis-en un autre.');
        await setConfig(client, message.guild.id, { 'boostMessage.role': role.id });
        const boosters = message.guild.members.cache.filter(m => m.premiumSince && !m.roles.cache.has(role.id));
        const results = await mapLimit([...boosters.values()], m => m.roles.add(role, 'Rôle booster'), 3);
        return ok(message, `<@&${role.id}> sera donné à chaque boost.${results.length ? ` Donné à ${results.filter(r => r.ok).length} booster(s) actuel(s).` : ''}`);
    },
};
