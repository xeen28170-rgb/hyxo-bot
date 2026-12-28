'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'savecontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Enregistre un container (réponds à son message, ou après l\'avoir créé)',
    usage: '<nom>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.save(message, 'container', args);
    },
};
