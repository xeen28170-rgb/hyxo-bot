'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'slowmode',
    category: 'config',
    description: 'Change la durée du mode lent sur un salon (max 6h)',
    usage: '[#salon] <durée> | off',
    permissions: ['ManageChannels'],
    async run(client, message, args) {
        // Dans les deux ordres : « +slowmode 10s #salon » ou « +slowmode #salon 10s ».
        if (args[1] && Helpers.resolveChannel(message.guild, args[0])) args = [args[1], args[0]];
        const durationStr = args[0];
        if (!durationStr) return message.channel.send({ embeds: [EmbedHelper.error('Veuillez fournir une durée (ex: 5s, 10m).')] });

        const durationMs = ['0', 'off'].includes(durationStr.toLowerCase()) ? 0 : Helpers.parseDuration(durationStr);
        if (durationMs === null) return message.channel.send({ embeds: [EmbedHelper.error('Durée invalide.')] });

        const seconds = Math.floor(durationMs / 1000);
        if (seconds > 21600) return message.channel.send({ embeds: [EmbedHelper.error('Le mode lent ne peut pas dépasser 6 heures.')] });

        const channel = Helpers.resolveChannel(message.guild, args[1]) || message.channel;
        await channel.setRateLimitPerUser(seconds);

        message.channel.send({ embeds: [EmbedHelper.success(`Le mode lent de **${channel.name}** a été fixé à **${durationStr}**.`)] });
    },
};
