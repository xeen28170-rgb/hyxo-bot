'use strict';

const Ticket = require('../../models/Ticket');
const { fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'stars',
    category: 'tickets',
    description: 'Affiche les messages marqués d\'une étoile dans le ticket',
    usage: '',
    async run(_client, message) {
        const ticket = await Ticket.findOne({ channelId: message.channel.id });
        if (!ticket) return fail(message, 'Ce salon n\'est pas un ticket.');
        return sendList(message, 'Messages importants', (ticket.stars || []).map(s => `<@${s.author}> · [${s.text.replace(/[[\]\n]/g, ' ').slice(0, 120)}](https://discord.com/channels/${message.guild.id}/${message.channel.id}/${s.id}) · \`${s.id}\``), { empty: 'Aucun message. Réagis avec une étoile à un message du ticket pour l\'ajouter.' });
    },
};
