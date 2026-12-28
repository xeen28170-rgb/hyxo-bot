'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allbans',
    category: 'utility',
    description: 'Affiche la liste des membres bannis du serveur',
    usage: '',
    permissions: ['BanMembers'],
    botPermissions: ['BanMembers'],
    async run(_client, message) {
        const bans = await message.guild.bans.fetch();
        return sendList(message, 'Membres bannis', bans.map(b => `${b.user.tag} (\`${b.user.id}\`)${b.reason ? ` · ${b.reason.slice(0, 80)}` : ''}`), { empty: 'Personne n\'est banni.' });
    },
};
