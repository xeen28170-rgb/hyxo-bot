'use strict';

const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const TicketService = require('../../services/ticketService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'convoc',
    category: 'tickets',
    description: 'Convoque un membre dans un ticket',
    usage: '<@membre> <raison>',
    permissions: ['ModerateMembers'],
    botPermissions: ['ManageChannels'],
    cooldown: 5,
    async run(client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args[0]);
        const reason = args.slice(1).join(' ').trim().slice(0, 500);
        if (!member || member.user.bot) return fail(message, 'Membre introuvable.');
        if (!reason) return fail(message, 'Indique la raison de la convocation.');
        const { channel } = await TicketService.openFor(client, message.guild, member.user, message.guildSettings, { convoc: { by: message.author.id, reason } });
        await channel.permissionOverwrites.edit(message.author.id, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
        const warned = await member.send({ embeds: [EmbedHelper.info('Convocation', `Tu es convoqué sur **${message.guild.name}** : <#${channel.id}>\n**Raison** · ${reason}`)] }).then(() => true).catch(() => false);
        return ok(message, `<@${member.id}> est convoqué dans <#${channel.id}>.${warned ? '' : ' Ses messages privés sont fermés, il verra seulement la mention.'}`);
    },
};
