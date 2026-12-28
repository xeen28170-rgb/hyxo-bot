'use strict';

const { toggleBlock } = require('../../utils/argKit');

module.exports = {
    name: 'blplainte',
    category: 'gestion',
    helpCategory: 'moderation',
    description: 'Bloque ou débloque un membre pour les plaintes',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleBlock(client, message, args, 'plainte', 'plaintes');
    },
};
