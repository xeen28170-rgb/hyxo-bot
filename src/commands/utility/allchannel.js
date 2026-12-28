'use strict';

const { ChannelType } = require('discord.js');
const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allchannel',
    category: 'utility',
    description: 'Affiche tous les salons du serveur',
    usage: '',
    async run(_client, message) {
        const channels = message.guild.channels.cache
            .filter(c => c.type !== ChannelType.GuildCategory && !c.isThread() && c.permissionsFor(message.member)?.has('ViewChannel'))
            .sort((a, b) => a.rawPosition - b.rawPosition);
        return sendList(message, 'Salons', channels.map(c => `<#${c.id}> · \`${c.id}\``), { empty: 'Aucun salon visible.' });
    },
};
