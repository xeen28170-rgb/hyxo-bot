'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allroles',
    category: 'utility',
    description: 'Affiche tous les rôles du serveur',
    usage: '',
    async run(_client, message) {
        const roles = message.guild.roles.cache.filter(r => r.id !== message.guild.id).sort((a, b) => b.position - a.position);
        return sendList(message, 'Rôles', roles.map(r => `<@&${r.id}> · ${r.members.size} membre(s)`), { empty: 'Aucun rôle.' });
    },
};
