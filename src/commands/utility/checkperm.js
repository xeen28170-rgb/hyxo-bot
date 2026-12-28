'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');

const KEY_PERMISSIONS = [
    ['Administrator', 'Administrateur'], ['ManageGuild', 'Gérer le serveur'], ['ManageRoles', 'Gérer les rôles'],
    ['ManageChannels', 'Gérer les salons'], ['ManageWebhooks', 'Gérer les webhooks'], ['BanMembers', 'Bannir'],
    ['KickMembers', 'Expulser'], ['ModerateMembers', 'Exclure temporairement'], ['ManageMessages', 'Gérer les messages'],
    ['ManageNicknames', 'Gérer les pseudos'], ['MentionEveryone', 'Mentionner @everyone'], ['ViewAuditLog', 'Voir les logs'],
    ['MuteMembers', 'Rendre muet en vocal'], ['DeafenMembers', 'Rendre sourd en vocal'], ['MoveMembers', 'Déplacer en vocal'],
];

module.exports = {
    KEY_PERMISSIONS,
    name: 'checkperm',
    aliases: ['perm'],
    category: 'utility',
    description: 'Vérifie les permissions d\'un membre',
    usage: '[membre]',
    async run(_client, message, args) {
        const member = args[0] ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        const here = message.channel.permissionsFor(member);
        const lines = KEY_PERMISSIONS.map(([name, label]) => `**${label}** · ${member.permissions.has(name) ? 'oui' : here?.has(name) ? 'dans ce salon' : 'non'}`);
        return info(message, `Permissions de ${member.displayName}`, lines.join('\n'));
    },
};
