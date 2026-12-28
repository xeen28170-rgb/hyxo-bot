'use strict';



module.exports = {
    name: 'voicelog',
    category: 'logs',
    description: 'Choisit le salon des logs : vocaux',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['voice', args[0] || 'here']);
    },
};
