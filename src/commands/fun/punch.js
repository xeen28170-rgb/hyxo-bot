'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'punch',
    category: 'fun',
    description: 'Mets un coup de poing à un membre, avec un GIF',
    usage: '<@membre>',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'punch');
    },
};
