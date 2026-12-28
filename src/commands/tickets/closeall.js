'use strict';

const Ticket = require('../../models/Ticket');
const TicketService = require('../../services/ticketService');
const { ok, fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'closeall',
    category: 'tickets',
    description: 'Ferme tous les tickets ouverts du serveur',
    usage: '[raison]',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageChannels'],
    cooldown: 30,
    async run(client, message, args) {
        const open = await Ticket.find({ guildId: message.guild.id, status: { $ne: 'closed' } });
        if (!open.length) return fail(message, 'Aucun ticket ouvert.');
        await info(message, 'Tickets', `Fermeture de **${open.length}** ticket(s)…`);
        for (const ticket of open) await TicketService.closeSilently(client, ticket, message.member, args.join(' ') || 'Fermeture de tous les tickets');
        return ok(message, `**${open.length}** ticket(s) fermé(s).`);
    },
};
