'use strict';



module.exports = {
    name: 'invitelink',
    category: 'owners',
    description: 'Affiche le lien d\'invitation du bot',
    usage: '',
    async run(client, message) {
        return client.commands.get('invite').run(client, message, []);
    },
};
