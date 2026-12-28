'use strict';

const { restrictMember } = require('../../utils/memberRestrictions');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'unrestrict',
    category: 'config',
    description: 'Rend une commande à un membre, ou un émoji à tout le monde',
    usage: '<@membre> <commande> | <émoji>',
    permissions: ['ManageRoles'],
    async run(client, message, args) {
        // « +unrestrict @membre commande » : restriction d'une commande pour un membre.
        if (/^(<@!?\d+>|\d{15,})$/.test(args[0] || '')) return restrictMember(client, message, args, false);

        const emojiArg = args[0];
        if (!emojiArg) return message.channel.send({ embeds: [EmbedHelper.error('Usage: `-unrestrict <émoji>`')] });

        const emojiId = emojiArg.match(/\d{15,}/)?.[0];
        const emoji = emojiId ? message.guild.emojis.cache.get(emojiId) : message.guild.emojis.cache.find(e => e.name === emojiArg);
        if (!emoji) return message.channel.send({ embeds: [EmbedHelper.error('Émoji introuvable sur ce serveur.')] });

        await emoji.edit({ roles: [] });
        message.channel.send({ embeds: [EmbedHelper.success(`L'émoji ${emoji} est de nouveau accessible à tout le monde.`)] });
    },
};
