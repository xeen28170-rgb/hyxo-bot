'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { fail } = require('../../utils/commandKit');
const { quoted } = require('../../utils/argKit');

module.exports = {
    name: 'bouton',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Envoie un message avec un bouton lien',
    usage: '"<texte>" <label> <url>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const parts = quoted(args.join(' '));
        const url = parts.pop();
        const label = parts.pop();
        const text = parts.join(' ');
        if (!text || !label || !/^https:\/\/\S+$/.test(url || '')) return fail(message, 'Exemple : `+bouton "Rejoins notre site" Ouvrir https://exemple.fr`');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(label.slice(0, 80)).setURL(url));
        return message.channel.send({ content: text.slice(0, 2000), components: [row], allowedMentions: { parse: [] }, raw: true });
    },
};
