'use strict';

const BotControl = require('../../services/botControlService');
const { ok } = require('../../utils/commandKit');

module.exports = {
    name: 'removeactivity',
    category: 'owners',
    description: 'Supprime l\'activité du bot',
    usage: '',
    ownerOnly: true,
    async run(client, message) {
        await BotControl.save({ activity: 'none' });
        BotControl.refresh(client);
        return ok(message, 'Activité supprimée.');
    },
};
