'use strict';



module.exports = {
    name: 'ticketlog',
    category: 'logs',
    description: 'Choisit le salon des logs : tickets',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['ticket', args[0] || 'here']);
    },
};
