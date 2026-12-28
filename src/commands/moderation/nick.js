'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'nick',
    category: 'moderation',
    description: 'Change le pseudo d\'un membre (vide = pseudo d\'origine)',
    usage: '<membre> [pseudo]',
    permissions: ['ManageNicknames'],
    botPermissions: ['ManageNicknames'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args);
        if (!target) return;
        if (!target.member?.manageable) return fail(message, 'Je ne peux pas renommer ce membre.');
        const nick = args.slice(1).join(' ').trim();
        if (nick.length > 32) return fail(message, 'Le pseudo est limité à 32 caractères.');
        await target.member.setNickname(nick || null, `Par ${message.author.tag}`);
        return ok(message, nick ? `**${target.tag}** s'appelle maintenant **${nick}**.` : `Pseudo de **${target.tag}** réinitialisé.`);
    },
};
