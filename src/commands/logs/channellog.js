'use strict';



module.exports = {
    name: 'channellog',
    category: 'logs',
    description: 'Choisit le salon des logs : salons',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['channel', args[0] || 'here']);
    },
};
