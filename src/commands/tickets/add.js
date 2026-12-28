'use strict';

const Ticket = require('../../models/Ticket');
const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'add',
    aliases: ['del'],
    category: 'tickets',
    description: 'Ajoute ou retire un membre au ticket',
    usage: '<membre> [#ticket]',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const target = args[1] ? Helpers.resolveChannel(message.guild, args[1]) : message.channel;
        const ticket = target && target.permissionsFor(message.member)?.has('ViewChannel')
            ? await Ticket.findOne({ channelId: target.id, status: { $ne: 'closed' } }) : null;
        if (!ticket) return message.channel.send({ embeds: [EmbedHelper.error('Ce salon n\'est pas un ticket ouvert.')] });

        const prefix = message.guildSettings?.prefix || client.prefix;
        const isRemove = message.content.trim().toLowerCase().startsWith(`${prefix}del`);
        const member = await Helpers.resolveMember(message.guild, args[0]);
        if (!member) return message.channel.send({ embeds: [EmbedHelper.error('Membre introuvable.')] });

        if (isRemove) {
            await target.permissionOverwrites.edit(member.id, { ViewChannel: false });
            await Ticket.updateOne({ _id: ticket._id }, { $pull: { participants: member.id } });
            return message.channel.send({ embeds: [EmbedHelper.success(`**${member.user.tag}** a été retiré du ticket.`)] });
        }

        await target.permissionOverwrites.edit(member.id, { ViewChannel: true, SendMessages: true });
        await Ticket.updateOne({ _id: ticket._id }, { $addToSet: { participants: member.id } });
        await message.channel.send({ embeds: [EmbedHelper.success(`**${member.user.tag}** a été ajouté au ticket.`)] });
    },
};
