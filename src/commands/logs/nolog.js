'use strict';



module.exports = {
    name: 'nolog',
    category: 'logs',
    description: 'Désactive un type de log',
    usage: '<type>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        if (!args[0]) return client.commands.get('logs').run(client, message, []);
        return client.commands.get('logs').run(client, message, [args[0], 'off']);
    },
};
