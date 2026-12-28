'use strict';

const Helpers = require('../../utils/helpers');
const Mail = require('../../services/mailService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'openmodmail',
    aliases: ['openmail'],
    category: 'tickets',
    description: 'Ouvre une discussion privée entre le staff et un membre',
    usage: '<@membre>',
    permissions: ['ManageMessages'],
    botPermissions: ['ManageChannels'],
    cooldown: 5,
    async run(client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args.join(' '));
        if (!args.length || !member) return fail(message, 'Membre introuvable.');
        if (member.user.bot) return fail(message, 'Impossible d\'écrire à un bot.');
        const { channel, created } = await Mail.open(client, message.guild, member.user, message.author);
        return ok(message, created ? `Mail ouvert : <#${channel.id}>. Le membre ne reçoit rien tant que tu n'as pas écrit dans ce salon.` : `Un mail est déjà ouvert avec ce membre : <#${channel.id}>.`);
    },
};
