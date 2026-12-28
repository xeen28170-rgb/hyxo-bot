'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const Giveaway = require('../../models/Giveaway');
const GiveawayService = require('../../services/giveawayService');

module.exports = {
    name: 'reroll',
    category: 'giveaway',
    description: 'Rejoue un giveaway terminé (le dernier si aucun ID n\'est donné)',
    usage: '[ID du message]',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const all = await Giveaway.find({ guildId: message.guild.id, ended: true });
        const giveaway = args[0] ? all.find(g => g.messageId === args[0]) || null : all.sort((a, b) => (b.endedAt || b.createdAt) - (a.endedAt || a.createdAt))[0] || null;
        if (!giveaway) return message.channel.send({ embeds: [EmbedHelper.error('Aucun giveaway terminé trouvé.')] });

        const winners = await GiveawayService.reroll(client, giveaway);
        if (!winners || !winners.length) return message.channel.send({ embeds: [EmbedHelper.error('Aucun participant éligible pour le reroll.')] });

        message.channel.send({ content: `🎉 **Gagnant(s):** ${winners.map(w => `<@${w}>`).join(', ')}` });
    },
};
