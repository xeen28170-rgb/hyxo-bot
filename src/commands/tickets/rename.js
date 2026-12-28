'use strict';

const Ticket = require('../../models/Ticket');
const EmbedHelper = require('../../utils/embedBuilder');
const nickCommand = require('../moderation/nick');

module.exports = {
    name: 'rename',
    category: 'tickets',
    description: 'Renomme un ticket, ou un membre si tu le mentionnes',
    usage: '<nom> | <membre> <pseudo>',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        // « +rename @membre pseudo » : renomme le membre, avec les règles de +nick.
        if (/^<@!?\d{17,20}>$/.test(args[0] || '')) {
            if (!message.member.permissions.has('ManageNicknames')) return message.channel.send({ embeds: [EmbedHelper.error('Il faut la permission Gérer les pseudos.')] });
            return nickCommand.run(client, message, args);
        }
        const ticket = await Ticket.findOne({ channelId: message.channel.id, status: 'open' });
        if (!ticket) return message.channel.send({ embeds: [EmbedHelper.error('Ce salon n\'est pas un ticket ouvert.')] });

        const name = args.join('-').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32);
        if (!name) return message.channel.send({ embeds: [EmbedHelper.error('Veuillez fournir un nom valide.')] });

        await message.channel.setName(name);
        message.channel.send({ embeds: [EmbedHelper.success(`Le ticket a été renommé en **${name}**.`)] });
    },
};
