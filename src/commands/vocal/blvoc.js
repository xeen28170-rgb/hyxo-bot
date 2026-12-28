'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'blvoc',
    aliases: ['blv'],
    category: 'vocal',
    description: 'Interdit tous les salons vocaux à un membre',
    usage: '[membre]',
    permissions: ['MoveMembers'],
    botPermissions: ['MoveMembers'],
    async run(client, message, args) {
        const list = message.guildSettings?.voiceGuard?.blacklist || [];
        if (!args[0]) return sendList(message, 'Liste', list.map(id => (message.guild.roles.cache.has(id) ? `<@&${id}>` : `<@${id}>`)), { empty: 'La liste est vide.' });
        const role = null;
        const target = role || await Helpers.resolveMember(message.guild, args.join(' '));
        const id = target?.id || Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        if (target && !role && !PermissionsHelper.canTarget(message.member, target)) return fail(message, 'Ce membre a un rôle supérieur ou égal au tien.');
        await setConfig(client, message.guild.id, { $addToSet: { 'voiceGuard.blacklist': id } });
        if (target?.voice?.channelId) await target.voice.disconnect('Blacklist vocale').catch(() => {});
        return ok(message, `${role ? `<@&${id}>` : `<@${id}>`} ne peut plus rejoindre de vocal.`);
    },
};
