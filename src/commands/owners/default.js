'use strict';



module.exports = {
    name: 'default',
    category: 'owners',
    description: 'Remet les réglages de ce serveur à zéro',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        return client.commands.get('reset').run(client, message, ['server']);
    },
};
