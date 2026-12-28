'use strict';

const { toggleBlock } = require('../../utils/argKit');

module.exports = {
    name: 'blreport',
    category: 'gestion',
    helpCategory: 'moderation',
    description: 'Bloque ou débloque un membre pour les suggestions et rapports',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleBlock(client, message, args, 'report', 'suggestions et rapports');
    },
};
