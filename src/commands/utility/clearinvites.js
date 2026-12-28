'use strict';

const Helpers = require('../../utils/helpers');
const Invites = require('../../services/inviteService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'clearinvites',
    category: 'utility',
    helpCategory: 'community',
    description: 'Remet à zéro les invitations d\'un membre, ou de tout le serveur',
    usage: '[@membre]',
    permissions: ['ManageGuild'],
    async run(_client, message, args) {
        const id = args[0] ? Helpers.resolveUserId(args[0]) : null;
        if (args[0] && !id) return fail(message, 'Membre introuvable.');
        Invites.clear(message.guild.id, id);
        return ok(message, id ? `Invitations de <@${id}> remises à zéro.` : 'Toutes les invitations du serveur sont remises à zéro.');
    },
};
