'use strict';

const { randomInt } = require('node:crypto');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'random',
    category: 'fun',
    description: 'Tire un nombre au hasard',
    usage: '<min> <max>',
    async run(_client, message, args) {
        const values = args.map(Number);
        const [min, max] = values.length === 1 ? [1, values[0]] : values;
        if (![min, max].every(Number.isSafeInteger) || min >= max || max - min > 2 ** 40) return fail(message, 'Indique deux nombres entiers, le plus petit d\'abord.');
        return info(message, 'Nombre au hasard', `Entre ${min} et ${max} : **${randomInt(min, max + 1)}**`);
    },
};
