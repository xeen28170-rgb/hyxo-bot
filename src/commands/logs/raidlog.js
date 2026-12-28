'use strict';



module.exports = {
    name: 'raidlog',
    category: 'logs',
    description: 'Choisit le salon des logs : raids',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['raid', args[0] || 'here']);
    },
};
