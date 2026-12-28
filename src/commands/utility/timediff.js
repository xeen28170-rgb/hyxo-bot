'use strict';

const Helpers = require('../../utils/helpers');
const { parseDate, parseTwoDates } = require('../../utils/dates');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'timediff',
    category: 'utility',
    description: 'Calcule la différence entre deux dates',
    usage: '<date1> [date2]',
    async run(_client, message, args) {
        const dates = parseTwoDates(args) || (parseDate(args.join(' ')) && [new Date(), parseDate(args.join(' '))]);
        if (!dates) return fail(message, 'Dates invalides. Exemple : `25/12/2026 31/12/2026 18:00`.');
        const [a, b] = dates;
        return info(message, 'Différence', `${Helpers.discordTimestamp(a, 'f')} → ${Helpers.discordTimestamp(b, 'f')}\n**${Helpers.formatDuration(Math.abs(b - a)) === 'Permanente' ? 'Aucune différence' : Helpers.formatDuration(Math.abs(b - a))}**`);
    },
};
