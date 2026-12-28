'use strict';



module.exports = {
    name: 'claim',
    category: 'tickets',
    description: 'Prend en charge le ticket actuel',
    usage: '',
    cooldown: 3,
    async run(client, message) {
        return client.commands.get('ticket').run(client, message, ['claim']);
    },
};
