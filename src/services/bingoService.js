'use strict';

/** Bingo : chacun reçoit une grille 3 × 3, les numéros sortent tout seuls, la première ligne gagne. */

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { randomInt } = require('node:crypto');
const EmbedHelper = require('../utils/embedBuilder');
const Logger = require('../utils/logger');

const MAX_NUMBER = 40;
const MAX_PLAYERS = 50;
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const games = new Map(); // salon → partie

function draw(count) {
    const pool = Array.from({ length: MAX_NUMBER }, (_, i) => i + 1);
    return Array.from({ length: count }, () => pool.splice(randomInt(pool.length), 1)[0]);
}
const show = (grid, drawn) => [0, 3, 6].map(r => grid.slice(r, r + 3).map(n => (drawn.includes(n) ? `[${String(n).padStart(2)}]` : ` ${String(n).padStart(2)} `)).join(' ')).join('\n');
const winners = (game, drawn) => [...game.players].filter(([, grid]) => LINES.some(line => line.every(i => drawn.includes(grid[i])))).map(([id]) => id);

const row = started => new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('bingo_join').setLabel(started ? 'Voir ma grille' : 'Prendre une grille').setStyle(started ? ButtonStyle.Secondary : ButtonStyle.Success));

const Bingo = {
    games,
    draw,
    winners,
    async start(message, { prize, wait, pace }) {
        const channel = message.channel;
        if (games.has(channel.id)) return false;
        const game = { guildId: message.guild.id, channelId: channel.id, hostId: message.author.id, prize, players: new Map(), drawn: [], started: false, stopped: false };
        games.set(channel.id, game);
        const lobby = () => ({
            embeds: [EmbedHelper.info('Bingo', `**À gagner** · ${prize}\n**Début** · <t:${Math.floor(game.startsAt / 1000)}:R>\n**Joueurs** · ${game.players.size}\n\nPrends ta grille avec le bouton. La première ligne complète gagne.`)],
            components: [row(false)], allowedMentions: { parse: [] },
        });
        game.startsAt = Date.now() + wait;
        try {
            game.message = await channel.send(lobby());
        } catch (error) {
            games.delete(channel.id);
            throw error;
        }
        setTimeout(() => void this.play(game, pace).catch(error => { games.delete(channel.id); Logger.warn(`[Bingo] ${error.message}`); }), wait).unref?.();
        return true;
    },

    async onButton(interaction) {
        const game = games.get(interaction.channelId);
        const reply = embed => interaction.reply({ embeds: [embed], flags: 64 });
        if (!game || game.message?.id !== interaction.message.id) return reply(EmbedHelper.error('Cette partie est terminée.'));
        if (!game.players.has(interaction.user.id)) {
            if (game.started) return reply(EmbedHelper.error('La partie a déjà commencé.'));
            if (game.players.size >= MAX_PLAYERS) return reply(EmbedHelper.error('La partie est complète.'));
            game.players.set(interaction.user.id, draw(9));
        }
        return reply(EmbedHelper.info('Ta grille', `\`\`\`\n${show(game.players.get(interaction.user.id), game.drawn)}\n\`\`\`\nTes numéros sont cochés tout seuls.`));
    },

    async play(game, pace) {
        const finish = async (title, text) => {
            games.delete(game.channelId);
            await game.message.edit({ embeds: [EmbedHelper.info(title, text)], components: [], allowedMentions: { parse: [] } });
        };
        if (game.stopped) return finish('Bingo annulé', 'La partie a été arrêtée.');
        if (!game.players.size) return finish('Bingo annulé', 'Personne n\'a pris de grille.');
        game.started = true;
        const order = draw(MAX_NUMBER);
        for (const number of order) {
            if (game.stopped) return finish('Bingo annulé', 'La partie a été arrêtée.');
            game.drawn.push(number);
            const won = winners(game, game.drawn);
            if (won.length) {
                const names = won.map(id => `<@${id}>`).join(', ');
                await finish('Bingo terminé', `**Gagnant${won.length > 1 ? 's' : ''}** · ${names}\n**Lot** · ${game.prize}\n**Numéros sortis** · ${game.drawn.join(', ')}`);
                return game.message.channel.send({ content: `BINGO ! ${names} gagne${won.length > 1 ? 'nt' : ''} **${game.prize}**.`, allowedMentions: { users: won } });
            }
            await game.message.edit({ embeds: [EmbedHelper.info(`Numéro ${number}`, `**À gagner** · ${game.prize}\n**Joueurs** · ${game.players.size}\n**Sortis** · ${game.drawn.join(', ')}`)], components: [row(true)], allowedMentions: { parse: [] } });
            await new Promise(resolve => setTimeout(resolve, pace));
        }
    },

    stop(channelId) {
        const game = games.get(channelId);
        if (!game) return false;
        game.stopped = true;
        return true;
    },
};

module.exports = Bingo;
