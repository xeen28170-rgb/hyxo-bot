'use strict';

const BotControl = require('../../services/botControlService');
const { ok } = require('../../utils/commandKit');

module.exports = {
    name: 'resetstatus',
    category: 'owners',
    description: 'Remet le statut et l\'activité d\'origine du bot',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        await BotControl.save({ activity: null, status: null });
        BotControl.refresh(client);
        return ok(message, 'Statut et activité d\'origine remis.');
    },
};
