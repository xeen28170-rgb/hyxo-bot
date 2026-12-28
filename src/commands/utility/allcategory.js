'use strict';

const { ChannelType } = require('discord.js');
const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allcategory',
    category: 'utility',
    description: 'Affiche toutes les catégories du serveur',
    usage: '',
    async run(_client, message) {
        const channels = message.guild.channels.cache
            .filter(c => c.type === ChannelType.GuildCategory && c.permissionsFor(message.member)?.has('ViewChannel'))
            .sort((a, b) => a.rawPosition - b.rawPosition);
        return sendList(message, 'Catégories', channels.map(c => `**${c.name}** · ${c.children.cache.size} salon(s)`), { empty: 'Aucune catégorie visible.' });
    },
};
