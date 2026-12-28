'use strict';



module.exports = {
    name: 'reactionlog',
    category: 'logs',
    description: 'Choisit le salon des logs : réactions',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['reaction', args[0] || 'here']);
    },
};
