'use strict';

const Ticket = require('../../models/Ticket');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'unclaim',
    category: 'tickets',
    description: 'Relâche la prise en charge du ticket',
    usage: '',
    cooldown: 3,
    async run(_client, message) {
        const ticket = await Ticket.findOne({ channelId: message.channel.id, status: { $ne: 'closed' } });
        if (!ticket) return fail(message, 'Ce salon n\'est pas un ticket ouvert.');
        if (!ticket.claimedBy) return fail(message, 'Personne n\'a pris ce ticket en charge.');
        if (ticket.claimedBy !== message.author.id && !message.member.permissions.has('ManageChannels')) return fail(message, 'Seule la personne qui a pris le ticket peut le relâcher.');
        await Ticket.updateOne({ _id: ticket._id }, { claimedBy: null, status: 'open' });
        return ok(message, 'Le ticket est de nouveau libre.');
    },
};
