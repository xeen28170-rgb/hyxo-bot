'use strict';

/**
 * Jeux automatiques (+jeux) : toutes les X minutes, un mini-jeu tiré au hasard est lancé
 * dans le salon choisi et le rôle choisi est prévenu. Le premier qui trouve gagne 1 point.
 * Les mini-jeux sont dans miniGames.js.
 */

const { AttachmentBuilder } = require('discord.js');
const EmbedHelper = require('../utils/embedBuilder');
const JeuxScore = require('../models/JeuxScore');
const Logger = require('../utils/logger');
const { insulte } = require('../config/insultes');
const { getGuildSettings } = require('../utils/guildSettings');
const { GAMES, GAME_KEYS, judge, pick } = require('./miniGames');

const TICK = 15_000;
const RECENT_LIMIT = 80;           // manches déjà vues, évitées tant que possible
const COLOR = 0x5865F2;
const IMAGE_NAME = 'jeu.png';

const active = new Map();          // guildId → manche en cours
const starting = new Map();        // guildId → jeton du lancement en préparation
const lastPlayed = new Map();      // guildId → horodatage de la dernière manche
const lastGame = new Map();        // guildId → dernier mini-jeu tiré
const recent = new Map();          // guildId → manches récentes
let timer = null;

const config = settings => ({
    enabled: false, channel: null, role: null, interval: 15, duration: 60,
    ...(settings?.jeux || {}),
});

/** Mini-jeu au hasard, jamais deux fois le même d'affilée ; si l'un échoue, un autre prend sa place. */
async function pickRound(guildId) {
    const seen = recent.get(guildId) || [];
    let candidates = GAME_KEYS.filter(key => key !== lastGame.get(guildId));
    while (candidates.length) {
        const game = pick(candidates);
        try {
            let round = await GAMES[game]();
            for (let i = 0; i < 5 && seen.includes(`${game}:${round.key}`); i++) round = await GAMES[game]();
            lastGame.set(guildId, game);
            recent.set(guildId, [...seen, `${game}:${round.key}`].slice(-RECENT_LIMIT));
            return { ...round, game };
        } catch (error) {
            Logger.warn(`[Jeux] ${game} indisponible : ${error.message}`);
            candidates = candidates.filter(key => key !== game);
        }
    }
    return null;
}

/** Lance une manche. Renvoie true si elle a été postée. */
async function play(client, guild, settings, { force = false } = {}) {
    const jeux = config(settings);
    if (!jeux.channel || (!jeux.enabled && !force) || active.has(guild.id) || starting.has(guild.id)) return false;
    const channel = guild.channels.cache.get(jeux.channel);
    if (!channel?.isTextBased?.()) return false;

    const token = Symbol('jeu');
    starting.set(guild.id, token);
    try {
        const round = await pickRound(guild.id);
        // Jeux coupés pendant la préparation (+jeux off).
        if (!round || starting.get(guild.id) !== token) return false;

        const duration = Math.min(Math.max(Number(jeux.duration) || 60, 15), 300);
        const role = jeux.role && guild.roles.cache.has(jeux.role) ? jeux.role : null;
        const rule = round.letters ? 'Réponds avec la lettre de ton choix · un seul essai' : 'Écris ta réponse dans le salon · essais illimités';
        const embed = EmbedHelper.info(round.title, round.text, {
            color: COLOR, footer: `${rule} · ${duration} s`,
            image: round.image ? `attachment://${IMAGE_NAME}` : undefined,
        });
        lastPlayed.set(guild.id, Date.now());
        const message = await channel.send({
            content: role ? `<@&${role}>` : undefined,
            embeds: [embed],
            files: round.image ? [new AttachmentBuilder(round.image, { name: IMAGE_NAME })] : [],
            allowedMentions: { parse: [], roles: role ? [role] : [] },
        }).catch(error => {
            Logger.warn(`[Jeux] Envoi impossible dans ${guild.id}/${channel.id} : ${error.message}`);
            return null;
        });
        if (!message || starting.get(guild.id) !== token) return false;

        const state = { ...round, channelId: channel.id, tried: new Set() };
        delete state.image;
        state.timeout = setTimeout(() => expire(guild.id, state, channel), duration * 1000);
        state.timeout.unref?.();
        active.set(guild.id, state);
        return true;
    } finally {
        if (starting.get(guild.id) === token) starting.delete(guild.id);
    }
}

async function expire(guildId, round, channel) {
    if (active.get(guildId) !== round) return;
    active.delete(guildId);
    await channel.send({
        embeds: [EmbedHelper.info('Temps écoulé', `Personne n'a trouvé. La bonne réponse était **${round.solution}**.${insulte('LOSE')}`, { color: EmbedHelper.Colors.WARNING })],
    }).catch(() => {});
}

/** Message d'un membre. Renvoie true si c'était une réponse au jeu en cours. */
async function onMessage(message) {
    const guildId = message.guild?.id;
    const round = active.get(guildId);
    if (!round || message.channelId !== round.channelId) return false;
    const verdict = judge(round, message.content);
    if (!verdict) return false;

    if (round.letters) {
        if (round.tried.has(message.author.id)) return true;
        round.tried.add(message.author.id);
    }
    const reaction = { higher: '⬆️', lower: '⬇️', pasted: '🚫' }[verdict];
    if (reaction) void Promise.resolve(message.react(reaction)).catch(() => {});
    if (verdict !== 'win') return true;

    // Retiré avant tout await : un seul gagnant possible.
    clearTimeout(round.timeout);
    active.delete(guildId);
    const points = await JeuxScore.addPoint(guildId, message.author.id);
    await message.channel.send({
        embeds: [EmbedHelper.success(`Bien joué ${message.author} ! La réponse était **${round.solution}**.\n+1 point · total **${points}** point${points > 1 ? 's' : ''}${insulte('WIN')}`)],
        allowedMentions: { parse: [] },
    }).catch(() => {});
    return true;
}

async function tick(client) {
    const now = Date.now();
    await Promise.all([...client.guilds.cache.values()].map(async guild => {
        if (active.has(guild.id) || starting.has(guild.id)) return;
        const settings = await getGuildSettings(client, guild.id, { create: false }).catch(() => null);
        const jeux = config(settings);
        if (!jeux.enabled || !jeux.channel) return;
        const interval = Math.min(Math.max(Number(jeux.interval) || 15, 1), 1440) * 60_000;
        // Après un redémarrage, on attend un intervalle complet avant de prévenir le rôle.
        if (!lastPlayed.has(guild.id)) { lastPlayed.set(guild.id, now); return; }
        if (now - lastPlayed.get(guild.id) < interval) return;
        await play(client, guild, settings).catch(error => Logger.warn(`[Jeux] ${guild.id} : ${error.message}`));
    }));
}

function start(client) {
    if (timer) clearInterval(timer);
    timer = setInterval(() => tick(client).catch(() => {}), TICK);
    timer.unref?.();
}

/** Arrêt sur un serveur : la manche en cours (ou en préparation) est annulée. */
function stop(guildId) {
    clearTimeout(active.get(guildId)?.timeout);
    active.delete(guildId);
    starting.delete(guildId);
    lastPlayed.delete(guildId);
}

// peek : manche en cours (lecture seule, pour les tests).
const peek = guildId => active.get(guildId) || null;

module.exports = { start, stop, play, tick, onMessage, config, peek };
