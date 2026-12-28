'use strict';

const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'mutelist',
    category: 'moderation',
    description: 'Affiche la liste de tous les mutes en cours sur le serveur',
    permissions: ['ManageMessages'],
    async run(client, message) {
        const settings = message.guildSettings || client.cache.getGuild(message.guild.id);
        const muteRoleId = settings?.moderation?.muteRole;
        const muted = message.guild.members.cache.filter(m => m.roles.cache.has(muteRoleId) || m.communicationDisabledUntilTimestamp > Date.now());
        return sendList(message, 'Membres muets', muted.map(m => `${m.user.tag} (\`${m.id}\`)`), { empty: 'Aucun membre muet.' });
    },
};
