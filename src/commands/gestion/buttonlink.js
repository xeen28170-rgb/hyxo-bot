'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'buttonlink',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Envoie un bouton avec un lien',
    usage: '<url> [label]',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const [url, ...label] = args;
        if (!/^https:\/\/\S+$/.test(url || '')) return fail(message, 'Le lien doit commencer par https://.');
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(label.join(' ').slice(0, 80) || 'Ouvrir le lien').setURL(url));
        return message.channel.send({ components: [row], raw: true });
    },
};
