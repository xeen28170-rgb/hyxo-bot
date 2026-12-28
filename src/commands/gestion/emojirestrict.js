'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info } = require('../../utils/commandKit');
const { findEmoji } = require('../../utils/argKit');

module.exports = {
    name: 'emojirestrict',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Réserve un emoji à un ou plusieurs rôles',
    usage: '<emoji> <@rôle…> | <emoji> off',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageGuildExpressions'],
    async run(_client, message, args) {
        const emoji = findEmoji(message.guild, args[0]);
        if (!emoji) return fail(message, 'Emoji introuvable sur ce serveur.');
        if (args[1]?.toLowerCase() === 'off') {
            await emoji.edit({ roles: [] });
            return ok(message, `Emoji **${emoji.name}** utilisable par tout le monde.`);
        }
        const roles = [...new Set(args.slice(1).map(a => Helpers.resolveRole(message.guild, a)).concat(Helpers.resolveRole(message.guild, args.slice(1).join(' '))).filter(Boolean).map(r => r.id))];
        if (!roles.length) return info(message, `Emoji ${emoji.name}`, emoji.roles.cache.size ? `Réservé à ${emoji.roles.cache.map(r => `<@&${r.id}>`).join(', ')}` : 'Utilisable par tout le monde.');
        await emoji.edit({ roles: [...new Set([...emoji.roles.cache.keys(), ...roles])] });
        return ok(message, `Emoji **${emoji.name}** réservé à ${roles.map(id => `<@&${id}>`).join(', ')}.`);
    },
};
