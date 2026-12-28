'use strict';

const Ticket = require('../../models/Ticket');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'delstar',
    category: 'tickets',
    description: 'Retire un message des messages importants du ticket',
    usage: '<ID du message>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const ticket = await Ticket.findOne({ channelId: message.channel.id });
        const id = args[0]?.split('/').pop();
        if (!ticket?.stars?.some(s => s.id === id)) return fail(message, 'Ce message n\'est pas dans la liste de ce ticket.');
        await Ticket.updateOne({ _id: ticket._id }, { stars: ticket.stars.filter(s => s.id !== id) });
        return ok(message, 'Message retiré de la liste.');
    },
};
