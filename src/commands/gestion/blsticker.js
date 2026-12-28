'use strict';

const { toggleBlock } = require('../../utils/argKit');

module.exports = {
    name: 'blsticker',
    category: 'gestion',
    helpCategory: 'moderation',
    description: 'Supprime les stickers envoyés par un membre',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageMessages'],
    async run(client, message, args) {
        return toggleBlock(client, message, args, 'sticker', 'stickers');
    },
};
