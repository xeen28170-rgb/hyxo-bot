'use strict';

const Helpers = require('../../utils/helpers');
const ServerTools = require('../../services/serverToolsService');
const { fail, info } = require('../../utils/commandKit');
const { KEY_PERMISSIONS } = require('./checkperm');


module.exports = {
    name: 'allprofil',
    category: 'utility',
    description: 'Affiche le profil détaillé d\'un membre',
    usage: '[membre]',
    async run(_client, message, args) {
        const member = args[0] ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        const roles = member.roles.cache.filter(r => r.id !== message.guild.id).sort((a, b) => b.position - a.position);
        const key = KEY_PERMISSIONS.filter(([name]) => member.permissions.has(name)).map(([, label]) => label);
        const lines = [
            `**Compte** · ${member.user.tag} (\`${member.id}\`)${member.user.bot ? ' · bot' : ''}`,
            `**Surnom** · ${member.nickname || 'aucun'}`,
            `**Compte créé** · ${Helpers.discordTimestamp(member.user.createdAt, 'D')} (${Helpers.discordTimestamp(member.user.createdAt, 'R')})`,
            `**Arrivée** · ${Helpers.discordTimestamp(member.joinedAt, 'D')} (${Helpers.discordTimestamp(member.joinedAt, 'R')})`,
            member.premiumSince ? `**Booste depuis** · ${Helpers.discordTimestamp(member.premiumSince, 'R')}` : null,
            `**Messages comptés** · ${ServerTools.messageCount(message.guild.id, member.id)}`,
            `**Permissions clés** · ${key.join(', ') || 'aucune'}`,
            `**Rôles (${roles.size})** · ${roles.map(r => `<@&${r.id}>`).join(' ').slice(0, 1500) || 'aucun'}`,
        ];
        return info(message, `Profil de ${member.displayName}`, lines.filter(Boolean).join('\n'), { thumbnail: member.displayAvatarURL({ size: 256 }) });
    },
};
