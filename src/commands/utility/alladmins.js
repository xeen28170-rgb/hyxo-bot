'use strict';

const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'alladmins',
    aliases: ['alladmin'],
    category: 'utility',
    description: 'Affiche la liste des membres (hors bots) ayant la permission administrateur',
    async run(client, message) {
        const admins = message.guild.members.cache.filter(m => !m.user.bot && m.permissions.has('Administrator'));
        return sendList(message, 'Administrateurs', admins.map(a => `${a.user.tag} (\`${a.id}\`)`), { empty: 'Aucun admin humain.' });
    },
};
