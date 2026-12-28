'use strict';

const { canRead, sendList } = require('../../utils/commandKit');

const cut = text => String(text || 'vide').replace(/\s+/g, ' ').slice(0, 150);

module.exports = {
    name: 'snipeeditglobal',
    category: 'utility',
    description: 'Affiche les derniers messages modifiés du serveur',
    usage: '',
    async run(client, message) {
        const items = [];
        for (const channel of message.guild.channels.cache.values()) {
            if (!canRead(message.member, channel)) continue; // uniquement les salons visibles par l'auteur
            for (const s of client.cache.get(`snipeedit_${channel.id}`) || []) items.push({ ...s, channelId: channel.id });
        }
        items.sort((a, b) => b.timestamp - a.timestamp);
        return sendList(message, 'Messages modifiés', items.slice(0, 50).map(s => `<@${s.author.id}> dans <#${s.channelId}>\n${cut(s.content)} → ${cut(s.after)}`), { empty: 'Aucun message modifié en mémoire.', perPage: 6 });
    },
};
