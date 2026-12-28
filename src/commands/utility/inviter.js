'use strict';

const Helpers = require('../../utils/helpers');
const Invites = require('../../services/inviteService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'inviter',
    category: 'utility',
    helpCategory: 'community',
    description: 'Affiche qui a invité un membre',
    usage: '[@membre]',
    async run(_client, message, args) {
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        const join = Invites.joinOf(message.guild.id, member.id);
        return info(message, 'Inviteur', join?.by ? `<@${member.id}> a été invité par <@${join.by}> avec le code \`${join.code}\`, ${Helpers.discordTimestamp(join.at, 'R')}.` : `Je ne sais pas qui a invité <@${member.id}> : il est arrivé avant le suivi, ou par un lien sans auteur connu.`);
    },
};
