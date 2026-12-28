'use strict';

const EventEmbeds = require('../../services/eventEmbedService');

module.exports = {
    name: 'boostembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Configure l\'embed de boost',
    usage: 'create <titre> | <texte> | enable [#salon] | disable | color | image | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return EventEmbeds.command(client, message, args, 'boost');
    },
};
