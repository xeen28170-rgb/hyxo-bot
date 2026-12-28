'use strict';

const { showSnipe } = require('../../utils/snipes');


module.exports = {
    name: 'snipeedit',
    category: 'utility',
    description: 'Affiche les derniers messages modifiés du salon',
    usage: '[salon] [numéro]',
    async run(client, message, args) {
        return showSnipe(client, message, args, 'snipeedit', 'Message modifié');
    },
};
