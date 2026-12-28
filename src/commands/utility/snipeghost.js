'use strict';

const { showSnipe } = require('../../utils/snipes');


module.exports = {
    name: 'snipeghost',
    category: 'utility',
    description: 'Affiche les mentions supprimées du salon (ghost pings)',
    usage: '[salon] [numéro]',
    async run(client, message, args) {
        return showSnipe(client, message, args, 'snipeghost', 'Mention supprimée');
    },
};
