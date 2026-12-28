'use strict';

const { AttachmentBuilder } = require('discord.js');
const SavedEmbeds = require('../../services/savedEmbedService');
const { fail, canRead } = require('../../utils/commandKit');

module.exports = {
    name: 'capture',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Récupère le contenu brut (JSON) d\'un message',
    usage: '<lien du message>',
    permissions: ['ManageMessages'],
    cooldown: 5,
    async run(_client, message, args) {
        const match = /channels\/(\d+)\/(\d+)\/(\d+)/.exec(args[0] || '');
        const channel = match ? message.guild.channels.cache.get(match[2]) : message.channel;
        const id = match ? match[3] : args[0] || message.reference?.messageId;
        if (match && match[1] !== message.guild.id) return fail(message, 'Ce message est sur un autre serveur.');
        if (!channel?.messages || !canRead(message.member, channel)) return fail(message, 'Tu ne peux pas lire ce salon.');
        const target = id && await channel.messages.fetch(id).catch(() => null);
        if (!target) return fail(message, 'Message introuvable. Donne son lien, ou réponds-lui.');
        const data = { content: target.content || undefined, embeds: target.embeds.map(e => e.toJSON()), components: target.components.map(c => c.toJSON()) };
        if (data.embeds[0]) SavedEmbeds.remember(message, 'embed', data.embeds[0]);
        const container = data.components.find(c => c.type === 17);
        if (container) SavedEmbeds.remember(message, 'container', container);
        return message.channel.send({ content: `Message capturé.${data.embeds[0] ? ' `+saveembed <nom>` pour garder l\'embed.' : ''}${container ? ' `+savecontainer <nom>` pour garder le container.' : ''}`, files: [new AttachmentBuilder(Buffer.from(JSON.stringify(data, null, 2)), { name: 'message.json' })] });
    },
};
