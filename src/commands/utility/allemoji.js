'use strict';

const { sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'allemoji',
    category: 'utility',
    description: 'Affiche tous les emojis du serveur',
    usage: '',
    async run(_client, message) {
        const emojis = message.guild.emojis.cache.sort((a, b) => a.name.localeCompare(b.name));
        return sendList(message, 'Emojis', emojis.map(e => `[:${e.name}:](${e.imageURL()}) · \`${e.id}\`${e.animated ? ' · animé' : ''}`), { empty: 'Aucun emoji.' });
    },
};
