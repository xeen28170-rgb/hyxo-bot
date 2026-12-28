'use strict';

const Helpers = require('../../utils/helpers');
const Ticket = require('../../models/Ticket');
const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'convocations',
    category: 'tickets',
    description: 'Liste les convocations',
    usage: '',
    permissions: ['ModerateMembers'],
    async run(_client, message) {
        const list = (await Ticket.find({ guildId: message.guild.id })).filter(t => t.convoc).sort((a, b) => b.createdAt - a.createdAt);
        return sendList(message, 'Convocations', list.map(t => `<@${t.userId}> par <@${t.convoc.by}> ${Helpers.discordTimestamp(t.createdAt, 'R')} · ${t.status === 'closed' ? 'fermée' : `<#${t.channelId}>`}\n${t.convoc.reason.slice(0, 150)}`), { empty: 'Aucune convocation.', perPage: 8 });
    },
};
