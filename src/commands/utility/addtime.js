'use strict';

const Helpers = require('../../utils/helpers');
const { parseDate } = require('../../utils/dates');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'addtime',
    category: 'utility',
    description: 'Ajoute une durée à une date ou un timestamp',
    usage: '[date ou timestamp] <durée>',
    async run(_client, message, args) {
        const duration = Helpers.parseDuration(args.at(-1));
        const text = args.slice(0, -1).join(' ').trim();
        const start = !text || text === 'now' ? new Date() : /^(<t:)?\d{9,13}/.test(text) ? new Date(Number(/\d{9,13}/.exec(text)[0]) * (/\d{13}/.test(text) ? 1 : 1000)) : parseDate(text);
        if (!duration || !start || Number.isNaN(+start)) return fail(message, 'Exemples : `+addtime 2h`, `+addtime 25/12/2026 3d`, `+addtime 1767225600 1h`.');
        const result = new Date(+start + duration);
        if (Number.isNaN(+result)) return fail(message, 'Cette date est trop lointaine.');
        return info(message, 'Date calculée', `${Helpers.discordTimestamp(result, 'F')} (${Helpers.discordTimestamp(result, 'R')})\nTimestamp : \`${Math.floor(result / 1000)}\``);
    },
};
