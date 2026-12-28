'use strict';

const { ChannelType } = require('discord.js');
const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allthread',
    category: 'utility',
    description: 'Affiche tous les fils actifs du serveur',
    usage: '',
    cooldown: 5,
    async run(_client, message) {
        const { threads } = await message.guild.channels.fetchActiveThreads();
        const visible = threads.filter(t => t.permissionsFor(message.member)?.has('ViewChannel')
            && (!t.type || t.type !== ChannelType.PrivateThread || t.members.cache.has(message.author.id) || message.member.permissions.has('ManageThreads')));
        return sendList(message, 'Fils actifs', visible.map(t => `<#${t.id}> · dans <#${t.parentId}>`), { empty: 'Aucun fil actif visible.' });
    },
};
