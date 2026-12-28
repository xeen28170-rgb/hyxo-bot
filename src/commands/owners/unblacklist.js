'use strict';



module.exports = {
    name: 'unblacklist',
    category: 'owners',
    description: 'Retire un membre de la blacklist du bot',
    usage: '<@membre>',
    ownerOnly: true,
    async run(client, message, args) {
        return client.commands.get('unbl').run(client, message, args);
    },
};
