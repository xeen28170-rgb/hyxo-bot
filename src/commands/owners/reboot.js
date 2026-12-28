'use strict';

const { info } = require('../../utils/commandKit');

module.exports = {
    name: 'reboot',
    aliases: ['restart'],
    category: 'owners',
    description: 'Redémarre le bot',
    usage: '',
    ownerOnly: true,
    async run(_client, message) {
        await info(message, 'Redémarrage', 'Je sauvegarde tout et je redémarre. Si je ne reviens pas dans 2 minutes, relance-moi depuis l\'hébergeur.');
        setTimeout(() => process.emit('hyxoReboot'), 1_500);
    },
};
