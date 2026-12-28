'use strict';

const { ok, fail } = require('../../utils/commandKit');
const { findEmoji } = require('../../utils/argKit');

module.exports = {
    name: 'emojirename',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Renomme un emoji du serveur',
    usage: '<emoji> <nouveau nom>',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    async run(_client, message, args) {
        const emoji = findEmoji(message.guild, args[0]);
        const name = args[1] || '';
        if (!emoji) return fail(message, 'Emoji introuvable sur ce serveur.');
        if (!/^\w{2,32}$/.test(name)) return fail(message, 'Le nom doit faire 2 à 32 caractères : lettres, chiffres ou _.');
        const before = emoji.name;
        await emoji.edit({ name, reason: `Par ${message.author.tag}` });
        return ok(message, `**${before}** s'appelle maintenant **${name}**.`);
    },
};
