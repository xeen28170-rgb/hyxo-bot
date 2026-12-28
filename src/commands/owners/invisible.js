'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'invisible',
    category: 'owners',
    description: 'Met le bot en mode Invisible',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        return BotControl.setStatus(client, message, 'invisible');
    },
};
