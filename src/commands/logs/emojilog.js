'use strict';



module.exports = {
    name: 'emojilog',
    category: 'logs',
    description: 'Choisit le salon des logs : emojis et stickers',
    usage: '<#salon> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return client.commands.get('logs').run(client, message, ['emoji', args[0] || 'here']);
    },
};
