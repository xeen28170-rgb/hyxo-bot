'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'pat',
    category: 'fun',
    description: 'Tapote la tête d\'un membre, avec un GIF',
    usage: '<@membre>',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'pat');
    },
};
