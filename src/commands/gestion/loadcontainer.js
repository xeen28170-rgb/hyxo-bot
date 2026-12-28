'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'loadcontainer',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Envoie un container enregistré',
    usage: '<nom> [#salon]',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.load(message, 'container', args);
    },
};
