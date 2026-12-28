'use strict';

const Ticket = require('../../models/Ticket');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'rappel',
    category: 'tickets',
    description: 'Programme un rappel dans le ticket',
    usage: '<temps> <message>',
    cooldown: 5,
    async run(client, message, args) {
        const ticket = await Ticket.findOne({ channelId: message.channel.id, status: { $ne: 'closed' } });
        if (!ticket) return fail(message, 'Ce salon n\'est pas un ticket ouvert. Ailleurs, utilise `+reminder`.');
        return client.commands.get('remind').run(client, message, args);
    },
};
