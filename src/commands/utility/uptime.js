'use strict';

const Helpers = require('../../utils/helpers');
const { info } = require('../../utils/commandKit');


module.exports = {
    name: 'uptime',
    category: 'utility',
    description: 'Affiche le temps de fonctionnement du bot',
    usage: '',
    async run(_client, message) {
        const since = new Date(Date.now() - process.uptime() * 1000);
        return info(message, 'Temps de fonctionnement', `En ligne depuis **${Helpers.formatDuration(process.uptime() * 1000)}** (${Helpers.discordTimestamp(since, 'f')}).`);
    },
};
