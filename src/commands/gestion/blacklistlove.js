'use strict';

const { toggleBlock } = require('../../utils/argKit');

module.exports = {
    name: 'blacklistlove',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Bloque ou débloque un membre pour les loves',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleBlock(client, message, args, 'love', 'loves');
    },
};
