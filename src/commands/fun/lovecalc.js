'use strict';

const Helpers = require('../../utils/helpers');
const Fun = require('../../services/funService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'lovecalc',
    category: 'fun',
    description: 'Calcule le pourcentage d\'amour entre deux membres',
    usage: '<@membre1> [@membre2]',
    async run(_client, message, args) {
        const ids = [...new Set(args.map(a => Helpers.resolveUserId(a)).filter(Boolean))];
        if (ids.length === 1) ids.unshift(message.author.id);
        if (ids.length !== 2 || ids[0] === ids[1]) return fail(message, 'Mentionne un ou deux membres.');
        const percent = Fun.percent('love', ...[...ids].sort());
        const filled = Math.round(percent / 10);
        return info(message, 'Calcul d\'amour', `<@${ids[0]}> et <@${ids[1]}>\n${'█'.repeat(filled)}${'░'.repeat(10 - filled)} **${percent} %**`);
    },
};
