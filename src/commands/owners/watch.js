'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'watch',
    category: 'owners',
    description: 'Change l\'activité du bot : « Regarde »',
    usage: '<texte>',
    ownerOnly: true,
    async run(client, message, args) {
        return BotControl.setActivity(client, message, 'watch', args);
    },
};
