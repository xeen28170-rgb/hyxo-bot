'use strict';



module.exports = {
    name: 'leave',
    aliases: ['serverleave'],
    category: 'owners',
    description: 'Fait quitter un serveur au bot',
    usage: '<ID du serveur>',
    ownerOnly: true,
    async run(client, message, args) {
        return client.commands.get('server-action').run(client, message, ['leave', ...args]);
    },
};
