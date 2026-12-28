'use strict';

const { fail, sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'search',
    category: 'utility',
    description: 'Recherche un membre sur le serveur',
    usage: '<pseudo>',
    cooldown: 3,
    async run(_client, message, args) {
        const query = args.join(' ').trim();
        if (!query) return fail(message, 'Indique un pseudo ou une partie du pseudo.');
        const members = await message.guild.members.search({ query, limit: 50 });
        return sendList(message, `Résultats pour « ${query.slice(0, 40)} »`, members.map(m => `<@${m.id}> · ${m.user.tag} (\`${m.id}\`)`), { empty: 'Aucun membre trouvé.' });
    },
};
