'use strict';



module.exports = {
    name: 'gwlog',
    category: 'logs',
    description: 'Choisit le salon des logs : giveaways',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['giveaway', args[0] || 'here']);
    },
};
