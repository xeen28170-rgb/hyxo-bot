'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'clearcontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime tous les containers enregistrés',
    usage: '',
    permissions: ['ManageMessages'],
    async run(_client, message) {
        return SavedEmbeds.clear(message, 'container');
    },
};
