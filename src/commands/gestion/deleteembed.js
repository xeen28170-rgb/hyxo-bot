'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'deleteembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime un embed enregistré',
    usage: '<nom>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.remove(message, 'embed', args);
    },
};
