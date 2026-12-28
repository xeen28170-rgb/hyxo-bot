'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'renameembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Renomme un embed enregistré',
    usage: '<ancien> <nouveau>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.rename(message, 'embed', args);
    },
};
