'use strict';

const { ok, fail } = require('../../utils/commandKit');
const { findEmoji } = require('../../utils/argKit');

module.exports = {
    name: 'unlockemoji',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Rend un emoji utilisable par tout le monde',
    usage: '<emoji>',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    async run(_client, message, args) {
        const emoji = findEmoji(message.guild, args[0]);
        if (!emoji) return fail(message, 'Emoji introuvable sur ce serveur.');
        await emoji.edit({ roles: [], reason: `Débloqué par ${message.author.tag}` });
        return ok(message, `Emoji **${emoji.name}** débloqué.`);
    },
};
