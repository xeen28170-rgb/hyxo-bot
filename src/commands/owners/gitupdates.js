'use strict';

const BotControl = require('../../services/botControlService');
const { ok, info } = require('../../utils/commandKit');

module.exports = {
    name: 'gitupdates',
    category: 'owners',
    description: 'Préviens-moi en privé quand une mise à jour est sur GitHub',
    usage: '[on/off]',
    ownerOnly: true,
    async run(_client, message, args) {
        const state = { on: true, off: false }[args[0]?.toLowerCase()];
        if (state === undefined) return info(message, 'Mises à jour Git', `Alertes **${BotControl.state.gitUpdates ? 'activées' : 'désactivées'}**.`);
        await BotControl.save({ gitUpdates: state });
        return ok(message, `Alertes de mise à jour **${state ? 'activées** : je vérifie GitHub toutes les heures' : 'désactivées**'}.`);
    },
};
