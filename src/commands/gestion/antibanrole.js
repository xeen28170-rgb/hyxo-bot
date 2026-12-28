'use strict';

const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'antibanrole',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Protège un rôle précis contre les ajouts non autorisés',
    usage: '<@rôle> [on/off]',
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles', 'ViewAuditLog'],
    async run(client, message, args) {
        if (!args.length) return fail(message, 'Indique un rôle.');
        return client.commands.get('antiaddrole').run(client, message, args);
    },
};
