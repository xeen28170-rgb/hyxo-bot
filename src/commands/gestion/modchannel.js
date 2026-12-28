'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'modchannel',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Réserve un salon au staff (rôles modérateurs, admins et support)',
    usage: '<#salon> [off]',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels', 'ManageRoles'],
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : null;
        if (!channel?.permissionOverwrites) return fail(message, 'Indique un salon.');
        if (args[1]?.toLowerCase() === 'off') {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: null });
            return ok(message, `<#${channel.id}> n'est plus réservé au staff.`);
        }
        const { modRoles = [], adminRoles = [], tickets = {} } = message.guildSettings || {};
        const roles = [...new Set([...modRoles, ...adminRoles, ...(tickets.supportRole || [])])].filter(id => message.guild.roles.cache.has(id));
        await channel.permissionOverwrites.edit(message.guild.members.me, { ViewChannel: true, SendMessages: true });
        for (const id of roles) await channel.permissionOverwrites.edit(id, { ViewChannel: true });
        await channel.permissionOverwrites.edit(message.guild.roles.everyone, { ViewChannel: false });
        return ok(message, `<#${channel.id}> est réservé au staff : ${roles.length ? roles.map(id => `<@&${id}>`).join(', ') : 'aucun rôle staff configuré, seuls les administrateurs le voient'}.`);
    },
};
