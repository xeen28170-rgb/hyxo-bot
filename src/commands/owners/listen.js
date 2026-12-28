'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'listen',
    category: 'owners',
    description: 'Change l\'activité du bot : « Écoute »',
    usage: '<texte>',
    ownerOnly: true,
    async run(client, message, args) {
        return BotControl.setActivity(client, message, 'listen', args);
    },
};
