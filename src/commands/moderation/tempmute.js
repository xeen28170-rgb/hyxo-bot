'use strict';

const Helpers = require('../../utils/helpers');
const command = require('./mute');
const { fail } = require('../../utils/commandKit');


module.exports = {
    name: 'tempmute',
    category: 'moderation',
    description: 'Rend muet temporairement un membre',
    usage: '<membre> <durée> [raison]',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    cooldown: 5,
    async run(client, message, args) {
        if (!Helpers.parseDuration(args[1])) return fail(message, 'Indique une durée après le membre. Exemples : `10m`, `2h`, `7d`.');
        return command.run(client, message, args);
    },
};
