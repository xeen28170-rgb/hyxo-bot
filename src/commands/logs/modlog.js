'use strict';



module.exports = {
    name: 'modlog',
    category: 'logs',
    description: 'Choisit le salon des logs : modération',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['mod', args[0] || 'here']);
    },
};
