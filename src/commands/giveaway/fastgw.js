'use strict';

const Helpers = require('../../utils/helpers');
const GiveawayService = require('../../services/giveawayService');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'fastgw',
    category: 'giveaway',
    description: 'Lance un giveaway rapide dans ce salon',
    usage: '<prix> <durée>',
    permissions: ['ManageMessages'],
    cooldown: 5,
    async run(client, message, args) {
        const duration = Helpers.parseDuration(args.at(-1));
        const prize = args.slice(0, -1).join(' ').trim();
        if (!duration || !prize || duration > 60 * 86_400_000) return fail(message, 'Exemple : `+fastgw Nitro 1h` (60 jours maximum).');
        return GiveawayService.create(client, message.channel, { prize: prize.slice(0, 200), duration, hostId: message.author.id, guildId: message.guild.id });
    },
};
