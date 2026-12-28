'use strict';

const Helpers = require('../../utils/helpers');
const { info } = require('../../utils/commandKit');

module.exports = {
    name: 'time',
    category: 'utility',
    description: 'Affiche l\'heure actuelle du bot',
    usage: '',
    async run(_client, message) {
        const now = new Date();
        return info(message, 'Heure', `**Paris** · ${now.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'full', timeStyle: 'medium' })}\n**Chez toi** · ${Helpers.discordTimestamp(now, 'F')}\n**Timestamp** · \`${Math.floor(now / 1000)}\``);
    },
};
