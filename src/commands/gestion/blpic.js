'use strict';

const { toggleBlock } = require('../../utils/argKit');

module.exports = {
    name: 'blpic',
    category: 'gestion',
    helpCategory: 'moderation',
    description: 'Bloque ou débloque un membre pour les commandes d\'images',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleBlock(client, message, args, 'pic', 'commandes d\'images');
    },
};
