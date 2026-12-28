'use strict';

const SavedEmbeds = require('../../services/savedEmbedService');

module.exports = {
    name: 'loadembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Envoie un embed enregistré',
    usage: '<nom> [#salon]',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        return SavedEmbeds.load(message, 'embed', args);
    },
};
