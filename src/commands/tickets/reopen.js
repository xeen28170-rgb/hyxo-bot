'use strict';

const Ticket = require('../../models/Ticket');
const TicketService = require('../../services/ticketService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'reopen',
    category: 'tickets',
    description: 'Rouvre un ticket fermé, dans un nouveau salon',
    usage: '<numéro>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels'],
    cooldown: 5,
    async run(client, message, args) {
        const number = parseInt(String(args[0] || '').replace('#', ''), 10);
        if (!number) return fail(message, 'Indique le numéro du ticket. Regarde `+tickets list closed`.');
        const ticket = await Ticket.findOne({ guildId: message.guild.id, ticketId: number, status: 'closed' });
        if (!ticket) return fail(message, 'Aucun ticket fermé avec ce numéro.');
        if (message.guild.channels.cache.has(ticket.channelId)) return fail(message, 'Ce ticket est en train de se fermer. Réessaie dans quelques secondes.');
        const member = await message.guild.members.fetch(ticket.userId).catch(() => null);
        if (!member) return fail(message, 'Le créateur de ce ticket a quitté le serveur.');
        const { channel } = await TicketService.openFor(client, message.guild, member.user, message.guildSettings, { reopen: ticket });
        return ok(message, `Ticket #${number} rouvert : <#${channel.id}>. Les anciens messages sont dans le transcript.`);
    },
};
