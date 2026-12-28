'use strict';

const { parseDate } = require('../../utils/dates');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'timestamp',
    category: 'utility',
    description: 'Génère un timestamp Discord (heure de Paris)',
    usage: '[date | durée]',
    async run(_client, message, args) {
        const date = parseDate(args.join(' ') || 'maintenant');
        if (!date) return fail(message, 'Date invalide. Exemples : `25/12/2026 18:30`, `2h`, `maintenant`.');
        const unix = Math.floor(date / 1000);
        return info(message, 'Timestamp Discord', ['f', 'F', 'd', 'D', 't', 'T', 'R'].map(s => `\`<t:${unix}:${s}>\` · <t:${unix}:${s}>`).join('\n'));
    },
};
