'use strict';

const Invites = require('../../services/inviteService');
const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'topinvites',
    category: 'utility',
    helpCategory: 'community',
    description: 'Affiche le classement des invitations',
    usage: '',
    cooldown: 5,
    async run(_client, message) {
        return sendList(message, 'Classement des invitations', Invites.top(message.guild.id).slice(0, 100).map((x, i) => `**${i + 1}.** <@${x.id}> · **${x.total}** (${x.left} parti(s))`), { empty: 'Aucune invitation comptée pour le moment.', perPage: 10 });
    },
};
