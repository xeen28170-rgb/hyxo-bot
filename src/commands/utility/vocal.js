'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'vocal',
    category: 'utility',
    description: 'Affiche les membres en vocal',
    usage: '',
    async run(_client, message) {
        const channels = message.guild.channels.cache.filter(c => c.isVoiceBased() && c.members.size && c.permissionsFor(message.member)?.has('ViewChannel'));
        return sendList(message, 'Salons vocaux occupés', channels.map(c => `<#${c.id}> · ${c.members.size}\n${c.members.map(m => `<@${m.id}>`).join(' ').slice(0, 900)}`), { empty: 'Personne en vocal.' });
    },
};
