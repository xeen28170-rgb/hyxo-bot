'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'mp',
    aliases: ['dm'],
    category: 'owners',
    ownerOnly: true,
    description: 'Envoie un message privé à un membre via le bot',
    usage: '<membre | ID de serveur> <message>',
    async run(client, message, args) {
        // ID d'un serveur du bot : message envoyé à son propriétaire.
        const guild = client.guilds.cache.get(args[0]);
        const target = guild ? await client.users.fetch(guild.ownerId).catch(() => null) : await Helpers.resolveUser(client, args[0]);
        const text = args.slice(1).join(' ');

        const prefix = message.guildSettings?.prefix || client.prefix;
        if (!target || !text) return message.channel.send({ embeds: [EmbedHelper.error(`Usage: \`${prefix}mp <membre> <message>\``)] });

        try {
            await target.send({ content: text, raw: true });
            message.channel.send({ embeds: [EmbedHelper.success(`Message envoyé à **${target.tag}**.`)] });
        } catch {
            message.channel.send({ embeds: [EmbedHelper.error('Impossible d\'envoyer un message à cet utilisateur (DM fermés).')] });
        }
    },
};
