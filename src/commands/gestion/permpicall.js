'use strict';

const Helpers = require('../../utils/helpers');
const { usedName, ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'permpicall',
    aliases: ['unpermpicall'],
    category: 'gestion',
    helpCategory: 'server',
    description: 'Autorise ou interdit les images à tout le monde dans un salon',
    usage: '<#salon>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels', 'ManageRoles'],
    async run(client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        if (!channel?.permissionOverwrites) return fail(message, 'Salon introuvable.');
        const allow = usedName(client, message) !== 'unpermpicall';
        await channel.permissionOverwrites.edit(message.guild.roles.everyone, { AttachFiles: allow, EmbedLinks: allow });
        return ok(message, `Tout le monde ${allow ? 'peut' : 'ne peut plus'} envoyer des images dans <#${channel.id}>. Les rôles autorisés avec +permpic gardent leur accès.`);
    },
};
