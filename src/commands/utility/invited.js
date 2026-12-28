'use strict';

const Helpers = require('../../utils/helpers');
const Invites = require('../../services/inviteService');
const { fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'invited',
    category: 'utility',
    helpCategory: 'community',
    description: 'Liste les membres invités par quelqu\'un',
    usage: '[@membre]',
    async run(_client, message, args) {
        const id = args.length ? Helpers.resolveUserId(args[0]) || (await Helpers.resolveMember(message.guild, args.join(' ')))?.id : message.author.id;
        if (!id) return fail(message, 'Membre introuvable.');
        return sendList(message, 'Membres invités', Invites.joinsBy(message.guild.id, id).sort((a, b) => b.at - a.at).map(j => `<@${j.userId}> · ${Helpers.discordTimestamp(j.at, 'R')}${j.left ? ' · parti' : ''}`), { empty: 'Personne pour le moment. Je compte les arrivées depuis que je suis le suivi des invitations.' });
    },
};
