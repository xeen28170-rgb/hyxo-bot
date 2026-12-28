'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'clearembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime tous les embeds enregistrés',
    usage: '',
    permissions: ['ManageMessages'],
    async run(_client, message) {
        return SavedEmbeds.clear(message, 'embed');
    },
};
