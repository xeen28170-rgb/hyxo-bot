'use strict';

const { randomInt } = require('node:crypto');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'roll',
    aliases: ['dice', 'des'],
    category: 'fun',
    description: 'Lance un ou plusieurs dés',
    usage: '[nombre]d[faces]',
    async run(_client, message, args) {
        const match = /^(\d{0,2})d?(\d{0,4})$/i.exec(args[0] || '1d6');
        const isDice = /d/i.test(args[0] || '1d6');
        const count = match ? Number(match[1] || 1) : 0;
        const faces = match && isDice ? Number(match[2] || 6) : 6;
        if (!(count >= 1 && count <= 25 && faces >= 2 && faces <= 1000)) return fail(message, 'Exemples : `+roll`, `+roll 3`, `+roll 2d20` (25 dés et 1000 faces maximum).');
        const rolls = Array.from({ length: count }, () => randomInt(1, faces + 1));
        return info(message, `${count} dé${count > 1 ? 's' : ''} à ${faces} faces`, count === 1 ? `**${rolls[0]}**` : `${rolls.join(' + ')} = **${rolls.reduce((a, b) => a + b, 0)}**`);
    },
};
