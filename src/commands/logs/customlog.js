'use strict';



module.exports = {
    name: 'customlog',
    category: 'logs',
    description: 'Choisit le salon des logs : commandes utilisées',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['custom', args[0] || 'here']);
    },
};
