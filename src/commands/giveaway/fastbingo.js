'use strict';

const Bingo = require('../../services/bingoService');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'fastbingo',
    category: 'giveaway',
    description: 'Lance un bingo rapide (20 secondes pour rejoindre)',
    usage: '[lot]',
    permissions: ['ManageMessages'],
    cooldown: 5,
    async run(_client, message, args) {
        const prize = args.join(' ').slice(0, 200) || 'la gloire';
        return await Bingo.start(message, { prize, wait: 20_000, pace: 3_000 }) ? null : fail(message, 'Un bingo est déjà en cours dans ce salon.');
    },
};
