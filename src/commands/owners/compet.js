'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'compet',
    category: 'owners',
    description: 'Change l\'activité du bot : « Participe à »',
    usage: '<texte>',
    ownerOnly: true,
    async run(client, message, args) {
        return BotControl.setActivity(client, message, 'compet', args);
    },
};
