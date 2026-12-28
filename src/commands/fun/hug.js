'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'hug',
    category: 'fun',
    description: 'Fais un câlin à un membre, avec un GIF',
    usage: '<@membre>',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'hug');
    },
};
