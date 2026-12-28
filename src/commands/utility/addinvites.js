'use strict';

const Helpers = require('../../utils/helpers');
const Invites = require('../../services/inviteService');
const { usedName, ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'addinvites',
    aliases: ['removeinvite'],
    category: 'utility',
    helpCategory: 'community',
    description: 'Ajoute des invitations à un membre',
    usage: '<@membre> <nombre>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const id = Helpers.resolveUserId(args[0]);
        const amount = parseInt(args[1], 10);
        if (!id || !(amount >= 1 && amount <= 100_000)) return fail(message, 'Indique un membre et un nombre.');
        const remove = usedName(client, message).startsWith('remove');
        Invites.addBonus(message.guild.id, id, remove ? -amount : amount);
        return ok(message, `**${amount}** invitation(s) ${remove ? 'retirée(s) à' : 'ajoutée(s) à'} <@${id}>. Total : **${Invites.count(message.guild.id, id).total}**.`);
    },
};
