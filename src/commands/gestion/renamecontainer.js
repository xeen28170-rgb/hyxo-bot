'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'renamecontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Renomme un container enregistré',
    usage: '<ancien> <nouveau>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.rename(message, 'container', args);
    },
};
