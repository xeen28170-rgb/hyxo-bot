'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'listembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Liste les embeds enregistrés',
    usage: '',
    permissions: ['ManageMessages'],
    async run(_client, message) {
        return SavedEmbeds.show(message, 'embed');
    },
};
