'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'smile',
    category: 'fun',
    description: 'Souris, avec un GIF',
    usage: '[@membre]',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'smile');
    },
};
