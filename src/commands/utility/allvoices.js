'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allvoices',
    category: 'utility',
    description: 'Affiche tous les salons vocaux',
    usage: '',
    async run(_client, message) {
        const channels = message.guild.channels.cache
            .filter(c => c.isVoiceBased() && c.permissionsFor(message.member)?.has('ViewChannel'))
            .sort((a, b) => a.rawPosition - b.rawPosition);
        return sendList(message, 'Salons vocaux', channels.map(c => `<#${c.id}> · ${c.members.size}${c.userLimit ? `/${c.userLimit}` : ''} membre(s)`), { empty: 'Aucun salon vocal visible.' });
    },
};
