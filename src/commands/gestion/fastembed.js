'use strict';

const { EmbedBuilder } = require('discord.js');
const EmbedHelper = require('../../utils/embedBuilder');
const SavedEmbeds = require('../../services/savedEmbedService');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'fastembed',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Crée un embed rapidement',
    usage: '<titre> | <description>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const [title, ...rest] = args.join(' ').split('|').map(s => s.trim());
        const description = rest.join(' | ');
        if (!title || !description) return fail(message, 'Exemple : `+fastembed Règlement | Reste poli avec tout le monde`');
        const embed = new EmbedBuilder().setColor(EmbedHelper.Colors.PRIMARY).setTitle(title.slice(0, 256)).setDescription(description.slice(0, 4000));
        SavedEmbeds.remember(message, 'embed', embed);
        return message.channel.send(SavedEmbeds.payload('embed', embed.toJSON()));
    },
};
