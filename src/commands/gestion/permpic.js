'use strict';

const Helpers = require('../../utils/helpers');
const { usedName, ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'permpic',
    aliases: ['unpermpic'],
    category: 'gestion',
    helpCategory: 'server',
    description: 'Autorise un rôle à envoyer des images dans un salon',
    usage: '<#salon> <@rôle>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels', 'ManageRoles'],
    async run(client, message, args) {
        const channel = Helpers.resolveChannel(message.guild, args[0]);
        const role = Helpers.resolveRole(message.guild, args.slice(1).join(' '));
        if (!channel?.permissionOverwrites || !role) return fail(message, 'Indique un salon puis un rôle.');
        const allow = usedName(client, message) !== 'unpermpic';
        await channel.permissionOverwrites.edit(role, { AttachFiles: allow, EmbedLinks: allow });
        return ok(message, `<@&${role.id}> ${allow ? 'peut' : 'ne peut plus'} envoyer des images dans <#${channel.id}>.`);
    },
};
