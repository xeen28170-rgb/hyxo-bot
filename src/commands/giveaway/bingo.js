'use strict';

const Bingo = require('../../services/bingoService');
const { ok, fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'bingo',
    category: 'giveaway',
    description: 'Organise un bingo : grille 3 × 3, la première ligne complète gagne',
    usage: 'create <lot> | end | list',
    permissions: ['ManageMessages'],
    cooldown: 5,
    async run(_client, message, args) {
        const sub = args[0]?.toLowerCase() || 'list';
        if (sub === 'list') return sendList(message, 'Bingos en cours', [...Bingo.games.values()].filter(g => g.guildId === message.guild.id).map(g => `<#${g.channelId}> · ${g.prize} · ${g.players.size} joueur(s)`), { empty: 'Aucun bingo en cours. Exemple : `+bingo create Un rôle VIP`.' });
        if (sub === 'end' || sub === 'stop') return Bingo.stop(message.channel.id) ? ok(message, 'Le bingo va s\'arrêter.') : fail(message, 'Aucun bingo en cours dans ce salon.');
        if (sub !== 'create') return fail(message, 'Utilise `create`, `end` ou `list`.');
        const prize = args.slice(1).join(' ').slice(0, 200) || 'la gloire';
        return await Bingo.start(message, { prize, wait: 60_000, pace: 5_000 }) ? null : fail(message, 'Un bingo est déjà en cours dans ce salon.');
    },
};
