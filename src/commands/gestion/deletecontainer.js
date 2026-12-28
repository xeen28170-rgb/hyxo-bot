'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'deletecontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime un container enregistré',
    usage: '<nom>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.remove(message, 'container', args);
    },
};
