'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'online',
    category: 'owners',
    description: 'Met le bot en mode En ligne',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        return BotControl.setStatus(client, message, 'online');
    },
};
