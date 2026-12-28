'use strict';

const Fun = require('../../services/funService');

module.exports = {
    name: 'cry',
    category: 'fun',
    description: 'Pleure, avec un GIF',
    usage: '[@membre]',
    cooldown: 3,
    async run(_client, message, args) {
        return Fun.gif(message, args, 'cry');
    },
};
