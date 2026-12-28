'use strict';

const { ok, fail } = require('../../utils/commandKit');
const { parseSwitch } = require('../../utils/argKit');

module.exports = {
    name: 'lockinvite',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Met en pause les invitations du serveur',
    usage: '[on/off]',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageGuild'],
    async run(_client, message, args) {
        const { state } = parseSwitch(message, args);
        const paused = message.guild.features.includes('INVITES_DISABLED');
        const next = state ?? !paused;
        if (next === paused) return fail(message, next ? 'Les invitations sont déjà en pause.' : 'Les invitations sont déjà ouvertes.');
        await message.guild.disableInvites(next);
        return ok(message, next ? 'Invitations **en pause** : plus personne ne peut rejoindre avec un lien.' : 'Invitations **rouvertes**.');
    },
};
