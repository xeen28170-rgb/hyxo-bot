'use strict';

const Fun = require('../../services/funService');
const { info } = require('../../utils/commandKit');

module.exports = {
    name: 'coinflip',
    aliases: ['pileouface'],
    category: 'fun',
    description: 'Lance une pièce',
    usage: '',
    async run(_client, message) {
        return info(message, 'Pile ou face', `**${Fun.pick(['Pile', 'Face'])}** !`);
    },
};
