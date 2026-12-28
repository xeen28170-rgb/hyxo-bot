'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'dnd',
    category: 'owners',
    description: 'Met le bot en mode Ne pas déranger',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        return BotControl.setStatus(client, message, 'dnd');
    },
};
