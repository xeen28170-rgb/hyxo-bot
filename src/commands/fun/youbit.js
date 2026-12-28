'use strict';

const Helpers = require('../../utils/helpers');
const { randomInt } = require('node:crypto');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'youbit',
    category: 'fun',
    description: 'Duel de nombres contre un membre, ou devine un nombre de 1 à 10',
    usage: '<@membre | nombre>',
    async run(_client, message, args) {
        const guess = /^\d{1,2}$/.test(args[0] || '') ? Number(args[0]) : null;
        if (guess !== null) {
            if (guess < 1 || guess > 10) return fail(message, 'Choisis un nombre de 1 à 10.');
            const secret = randomInt(1, 11);
            return info(message, 'YouBit', `J'avais choisi **${secret}** : ${secret === guess ? 'gagné !' : 'perdu, retente ta chance.'}`);
        }
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : null;
        if (!member || member.id === message.author.id) return fail(message, 'Indique un nombre de 1 à 10, ou mentionne un adversaire.');
        const [mine, theirs] = [randomInt(1, 101), randomInt(1, 101)];
        return info(message, 'YouBit', `<@${message.author.id}> · **${mine}**\n<@${member.id}> · **${theirs}**\n\n${mine === theirs ? 'Égalité !' : `<@${mine > theirs ? message.author.id : member.id}> gagne.`}`);
    },
};
