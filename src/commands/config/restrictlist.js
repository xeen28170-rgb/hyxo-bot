'use strict';

const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'restrictlist',
    category: 'config',
    description: 'Liste les commandes interdites à certains membres',
    usage: '',
    permissions: ['Administrator'],
    async run(_client, message) {
        return sendList(message, 'Restrictions', Object.entries(message.guildSettings?.config?.restrictions || {}).filter(([, names]) => names.length).map(([id, names]) => `<@${id}> · ${names.map(n => `\`${n}\``).join(', ')}`), { empty: 'Aucune restriction.' });
    },
};
