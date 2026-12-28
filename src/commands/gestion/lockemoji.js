'use strict';

const { ok, fail } = require('../../utils/commandKit');
const { findEmoji } = require('../../utils/argKit');

module.exports = {
    name: 'lockemoji',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Bloque un emoji : plus personne ne peut l\'utiliser',
    usage: '<emoji>',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    async run(_client, message, args) {
        const emoji = findEmoji(message.guild, args[0]);
        if (!emoji) return fail(message, 'Emoji introuvable sur ce serveur.');
        const role = message.guild.members.me.roles.botRole;
        if (!role) return fail(message, 'Il me faut mon rôle de bot sur ce serveur pour bloquer un emoji.');
        await emoji.edit({ roles: [role.id], reason: `Bloqué par ${message.author.tag}` });
        return ok(message, `Emoji **${emoji.name}** bloqué. Débloque-le avec \`+unlockemoji\`.`);
    },
};
