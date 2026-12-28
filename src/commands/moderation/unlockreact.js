'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'unlockreact',
    category: 'moderation',
    description: 'Autorise de nouveau les réactions dans un salon',
    usage: '[#salon]',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels', 'ManageRoles'],
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        if (!channel?.permissionOverwrites) return fail(message, 'Salon introuvable.');
        await channel.permissionOverwrites.edit(message.guild.roles.everyone, { AddReactions: null });
        return ok(message, `Réactions de nouveau possibles dans <#${channel.id}>.`);
    },
};
