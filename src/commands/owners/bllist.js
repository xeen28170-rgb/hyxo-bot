'use strict';

const Blacklist = require('../../models/Blacklist');
const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'bllist',
    category: 'owners',
    description: 'Affiche les membres blacklistés du bot',
    usage: '',
    ownerOnly: true,
    async run(_client, message) {
        return sendList(message, 'Blacklist du bot', (await Blacklist.find()).map(b => `<@${b.userId}> (\`${b.userId}\`) · ${String(b.reason).slice(0, 150)}`), { empty: 'Aucun membre blacklisté.' });
    },
};
