'use strict';



module.exports = {
    name: 'rolelog',
    category: 'logs',
    description: 'Choisit le salon des logs : rôles',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['role', args[0] || 'here']);
    },
};
