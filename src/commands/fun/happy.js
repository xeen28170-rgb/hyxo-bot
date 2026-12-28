'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'happy',
    category: 'fun',
    description: 'Montre ta joie, avec un GIF',
    usage: '[@membre]',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'happy');
    },
};
