'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info, canRead } = require('../../utils/commandKit');

module.exports = {
    name: 'lastmessage',
    category: 'utility',
    description: 'Affiche le dernier message d\'un salon',
    usage: '[#salon]',
    cooldown: 5,
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        if (!channel?.messages || !canRead(message.member, channel)) return fail(message, 'Salon introuvable, ou tu ne peux pas le lire.');
        const found = (await channel.messages.fetch({ limit: 1, before: message.id })).first();
        if (!found) return fail(message, 'Ce salon est vide.');
        return info(message, 'Dernier message', `<@${found.author.id}> · ${Helpers.discordTimestamp(found.createdAt, 'f')}\n${found.content?.slice(0, 1500) || '*(sans texte)*'}\n\n[Aller au message](${found.url})`);
    },
};
