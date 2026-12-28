'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'deleterole',
    category: 'moderation',
    description: 'Supprime un rôle',
    usage: '<@rôle>',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        await role.delete(`Par ${message.author.tag}`);
        return ok(message, `Rôle **${role.name}** supprimé.`);
    },
};
