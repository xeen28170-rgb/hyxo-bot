'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'stream',
    category: 'owners',
    description: 'Change l\'activité du bot : « En stream »',
    usage: '<lien Twitch ou YouTube> [texte]',
    ownerOnly: true,
    async run(client, message, args) {
        return BotControl.setActivity(client, message, 'stream', args);
    },
};
