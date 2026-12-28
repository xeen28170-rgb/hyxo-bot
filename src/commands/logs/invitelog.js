'use strict';



module.exports = {
    name: 'invitelog',
    category: 'logs',
    description: 'Choisit le salon des logs : invitations',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['invite', args[0] || 'here']);
    },
};
