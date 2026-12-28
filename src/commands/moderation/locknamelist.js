'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'locknamelist',
    category: 'moderation',
    description: 'Affiche les pseudos verrouillés',
    usage: '',
    permissions: ['ManageNicknames'],
    async run(_client, message) {
        const locked = Object.entries(message.guildSettings?.config?.lockedNames || {});
        return sendList(message, 'Pseudos verrouillés', locked.map(([id, nick]) => `<@${id}> · ${nick}`), { empty: 'Aucun pseudo verrouillé.' });
    },
};
