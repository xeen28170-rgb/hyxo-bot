'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'playto',
    category: 'owners',
    description: 'Change l\'activité du bot : « Joue à »',
    usage: '<texte>',
    ownerOnly: true,
    async run(client, message, args) {
        return BotControl.setActivity(client, message, 'playto', args);
    },
};
