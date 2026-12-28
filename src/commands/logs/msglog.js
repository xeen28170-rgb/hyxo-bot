'use strict';



module.exports = {
    name: 'msglog',
    category: 'logs',
    description: 'Choisit le salon des logs : messages',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['message', args[0] || 'here']);
    },
};
