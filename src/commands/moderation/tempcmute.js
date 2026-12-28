'use strict';

const Helpers = require('../../utils/helpers');
const command = require('./cmute');
const { fail } = require('../../utils/commandKit');


module.exports = {
    name: 'tempcmute',
    category: 'moderation',
    description: 'Coupe temporairement le micro d\'un membre en vocal',
    usage: '<membre> <durée> [raison]',
    permissions: ['MuteMembers'],
    botPermissions: ['MuteMembers'],
    cooldown: 5,
    async run(client, message, args) {
        if (!Helpers.parseDuration(args[1])) return fail(message, 'Indique une durée après le membre. Exemples : `10m`, `2h`, `7d`.');
        return command.run(client, message, args);
    },
};
