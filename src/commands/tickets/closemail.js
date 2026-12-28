'use strict';

const Mail = require('../../services/mailService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'closemail',
    category: 'tickets',
    description: 'Ferme le mail actuel et prévient le membre',
    usage: '',
    permissions: ['ManageMessages'],
    botPermissions: ['ManageChannels'],
    async run(client, message) {
        return await Mail.close(client, message.guild, message.channel.id, message.author) ? ok(message, 'Mail fermé. Le salon va être supprimé.') : fail(message, 'Ce salon n\'est pas un mail ouvert.');
    },
};
