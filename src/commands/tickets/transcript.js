'use strict';

const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const Ticket = require('../../models/Ticket');
const TicketService = require('../../services/ticketService');
const { fail, canRead } = require('../../utils/commandKit');

module.exports = {
    name: 'transcript',
    category: 'tickets',
    description: 'Génère le transcript d\'un ticket',
    usage: '[numéro ou #salon]',
    cooldown: 30,
    async run(client, message, args) {
        if (!TicketService.isTicketStaff(message.guildSettings, message.member)) return fail(message, 'Seul le staff peut générer un transcript.');
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        const ticket = await Ticket.findOne(channel ? { channelId: channel.id } : { guildId: message.guild.id, ticketId: parseInt(args[0], 10) });
        const target = message.guild.channels.cache.get(ticket?.channelId);
        if (!target) return fail(message, 'Ticket introuvable, ou son salon a été supprimé (le transcript est alors dans les logs de tickets).');
        if (!canRead(message.member, target)) return fail(message, 'Tu ne peux pas lire ce ticket.');
        return TicketService.saveTranscript(client, {
            channel: target,
            reply: payload => message.channel.send({ embeds: [EmbedHelper.error(payload.content)] }),
            deferReply: async () => {},
            editReply: payload => message.channel.send(payload),
        });
    },
};
