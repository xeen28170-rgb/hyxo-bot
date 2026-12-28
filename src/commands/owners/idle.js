'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'idle',
    category: 'owners',
    description: 'Met le bot en mode Inactif',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        return BotControl.setStatus(client, message, 'idle');
    },
};
