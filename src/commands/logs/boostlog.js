'use strict';



module.exports = {
    name: 'boostlog',
    category: 'logs',
    description: 'Choisit le salon des logs : boosts',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['boost', args[0] || 'here']);
    },
};
