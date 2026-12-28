'use strict';



module.exports = {
    name: 'inviteserv',
    category: 'owners',
    description: 'Crée une invitation vers un serveur du bot',
    usage: '<ID du serveur>',
    ownerOnly: true,
    async run(client, message, args) {
        return client.commands.get('server-action').run(client, message, ['invite', ...args]);
    },
};
