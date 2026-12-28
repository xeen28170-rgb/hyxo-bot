'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { mapLimit } = require('../../utils/concurrency');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'nickrole',
    category: 'moderation',
    description: 'Change le pseudo de tous les membres d\'un rôle',
    usage: '<@rôle> <pseudo> | <@rôle> reset',
    permissions: ['Administrator'],
    botPermissions: ['ManageNicknames'],
    cooldown: 30,
    async run(_client, message, args) {
        const role = Helpers.resolveRole(message.guild, args[0]);
        const nick = args.slice(1).join(' ').trim();
        if (!role || !nick || nick.length > 32) return fail(message, 'Indique un rôle et un pseudo de 32 caractères maximum (ou `reset`).');
        if (message.guild.members.cache.size < message.guild.memberCount) await message.guild.members.fetch();
        const targets = [...role.members.values()].filter(m => m.manageable && (m.id === message.author.id || PermissionsHelper.canTarget(message.member, m)));
        if (!targets.length) return fail(message, 'Aucun membre de ce rôle ne peut être renommé.');
        const results = await mapLimit(targets, m => m.setNickname(nick.toLowerCase() === 'reset' ? null : nick, `Par ${message.author.tag}`), 3);
        const done = results.filter(r => r.ok).length;
        return ok(message, `**${done}** membre(s) ${nick.toLowerCase() === 'reset' ? 'ont retrouvé leur pseudo' : `renommé(s) en **${nick}**`}.${results.length - done ? ` ${results.length - done} échec(s).` : ''}`);
    },
};
