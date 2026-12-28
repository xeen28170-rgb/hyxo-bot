'use strict';

const Helpers = require('../../utils/helpers');
const { canRead, fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'lastping',
    category: 'utility',
    description: 'Affiche le dernier message avec une mention dans un salon',
    usage: '[salon]',
    cooldown: 3,
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args.join(' ')) : message.channel;
        if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
        if (!canRead(message.member, channel)) return fail(message, 'Tu n\'as pas accès à ce salon.');
        const messages = await channel.messages.fetch({ limit: 100 });
        const found = messages.find(m => m.id !== message.id && (m.mentions.users.size || m.mentions.roles.size || m.mentions.everyone));
        if (!found) return info(message, 'Dernière mention', 'Aucune mention dans les 100 derniers messages.');
        const targets = [found.mentions.everyone ? '@everyone' : null, ...found.mentions.roles.map(r => `<@&${r.id}>`), ...found.mentions.users.map(u => `<@${u.id}>`)].filter(Boolean);
        return info(message, 'Dernière mention', `**Par** · <@${found.author.id}> ${Helpers.discordTimestamp(found.createdAt, 'R')}\n**Mentions** · ${targets.slice(0, 20).join(' ')}\n[Aller au message](${found.url})`);
    },
};
