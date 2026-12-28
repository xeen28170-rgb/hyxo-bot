'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'saveembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Enregistre un embed (réponds à son message, ou après l\'avoir créé)',
    usage: '<nom>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.save(message, 'embed', args);
    },
};
