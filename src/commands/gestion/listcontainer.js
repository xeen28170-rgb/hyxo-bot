'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'listcontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Liste les containers enregistrés',
    usage: '',
    permissions: ['ManageMessages'],
    async run(_client, message) {
        return SavedEmbeds.show(message, 'container');
    },
};
