'use strict';

const Extras = require('../../services/serverExtrasService');
const { ok } = require('../../utils/commandKit');

module.exports = {
    name: 'afk',
    category: 'utility',
    description: 'Indique que tu es absent : le bot prévient ceux qui te mentionnent',
    usage: '[raison]',
    cooldown: 5,
    async run(_client, message, args) {
        const reason = args.join(' ').trim().slice(0, 200) || 'sans raison précisée';
        Extras.setAfk(message.guild.id, message.author.id, reason);
        return ok(message, `<@${message.author.id}> est maintenant AFK : ${reason}`);
    },
};
