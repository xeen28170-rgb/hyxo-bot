'use strict';

const Helpers = require('../../utils/helpers');
const Ticket = require('../../models/Ticket');
const TicketService = require('../../services/ticketService');
const { ok, fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'tickets',
    category: 'tickets',
    description: 'Gère le système de tickets',
    usage: 'list [open/closed] | create [@membre] | settings',
    permissions: ['ManageChannels'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase() || 'list';
        if (['settings', 'config', 'panel'].includes(sub)) return client.commands.get('ticket').run(client, message, sub === 'panel' ? args : []);
        if (sub === 'create') {
            const member = args[1] ? await Helpers.resolveMember(message.guild, args.slice(1).join(' ')) : message.member;
            if (!member || member.user.bot) return fail(message, 'Membre introuvable.');
            if (await Ticket.findOne({ guildId: message.guild.id, userId: member.id, status: { $ne: 'closed' } })) return fail(message, 'Ce membre a déjà un ticket ouvert.');
            const { channel } = await TicketService.openFor(client, message.guild, member.user, message.guildSettings);
            return ok(message, `Ticket créé : <#${channel.id}>.`);
        }
        if (sub !== 'list') return fail(message, 'Utilise `list`, `create` ou `settings`.');
        const closed = ['closed', 'fermés', 'fermes'].includes(args[1]?.toLowerCase());
        const list = (await Ticket.find({ guildId: message.guild.id })).filter(t => (t.status === 'closed') === closed).sort((a, b) => b.ticketId - a.ticketId);
        return sendList(message, closed ? 'Tickets fermés' : 'Tickets ouverts', list.map(t => `**#${t.ticketId}** · <@${t.userId}>${closed ? ` · fermé ${t.closedAt ? Helpers.discordTimestamp(t.closedAt, 'R') : ''}${t.closeReason ? ` · ${t.closeReason.slice(0, 80)}` : ''}` : ` · <#${t.channelId}>${t.claimedBy ? ` · pris par <@${t.claimedBy}>` : ''}`}`), { empty: closed ? 'Aucun ticket fermé.' : 'Aucun ticket ouvert.' });
    },
};
