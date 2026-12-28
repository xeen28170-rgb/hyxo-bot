'use strict';

const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'allbots',
    category: 'utility',
    description: 'Affiche la liste des bots présents sur le serveur',
    async run(client, message) {
        const bots = message.guild.members.cache.filter(m => m.user.bot);
        return sendList(message, 'Bots', bots.map(b => `${b.user.tag} (\`${b.id}\`)`), { empty: 'Aucun bot.' });
    },
};
