'use strict';

/** Réglages du bot entier, gardés après un redémarrage : statut, activité, couleur, commandes, limite de serveurs. */

const { ActivityType } = require('discord.js');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const BotSettings = require('../models/BotSettings');
const EmbedHelper = require('../utils/embedBuilder');
const Logger = require('../utils/logger');
const { ok, fail } = require('../utils/commandKit');

const run = promisify(execFile);
const TYPES = { playto: ActivityType.Playing, listen: ActivityType.Listening, watch: ActivityType.Watching, compet: ActivityType.Competing, stream: ActivityType.Streaming };
const STATUS_LABELS = { online: 'En ligne', idle: 'Inactif', dnd: 'Ne pas déranger', invisible: 'Invisible' };
const NEVER_DISABLE = new Set(['cmd', 'help', 'reboot', 'secur']);
let state = {};

const findCommand = (client, name = '') => client.commands.get(name.toLowerCase()) || client.commands.get(client.aliases.get(name.toLowerCase())) || null;

const BotControl = {
    TYPES,
    NEVER_DISABLE,
    findCommand,
    get state() { return state; },

    async load(client) {
        state = await BotSettings.get();
        if (state.color != null) this.applyColor(client, state.color);
        this.applyCommands(client);
        return state;
    },
    async save(values) {
        state = await BotSettings.set(values);
        return state;
    },
    applyColor(client, color) {
        client.embedColor = color;
        EmbedHelper.Colors.PRIMARY = color;
    },
    applyCommands(client) {
        for (const command of client.commands.values()) {
            command.baseCooldown ??= command.cooldown || 0;
            command.disabled = Boolean(state.disabledCommands?.includes(command.name));
            command.cooldown = state.cooldowns?.[command.name] ?? command.baseCooldown;
        }
    },

    /** Présence à afficher, ou null si le statut n'a pas été personnalisé (rotation habituelle). */
    presence(rotation) {
        const activity = state.activity === 'none' ? [] : state.activity ? [state.activity] : [rotation];
        return { status: state.status || 'online', activities: activity };
    },
    refresh(client) {
        client.user.setPresence(this.presence({ name: `${client.prefix}help | Hyxo`, type: ActivityType.Playing }));
    },
    async setStatus(client, message, status) {
        await this.save({ status });
        this.refresh(client);
        return ok(message, `Statut du bot : **${STATUS_LABELS[status]}**.`);
    },
    async setActivity(client, message, kind, args) {
        let url;
        if (kind === 'stream') {
            url = args.find(a => /^https:\/\/(www\.)?(twitch\.tv|youtube\.com)\/\S+$/i.test(a));
            if (!url) return fail(message, 'Indique un lien Twitch ou YouTube. Exemple : `+stream https://twitch.tv/pseudo En live`.');
            args = args.filter(a => a !== url);
        }
        const name = args.join(' ').slice(0, 128) || (url ? url.split('/').filter(Boolean).pop() : '');
        if (!name) return fail(message, 'Indique le texte à afficher.');
        await this.save({ activity: { name, type: TYPES[kind], ...(url ? { url } : {}) } });
        this.refresh(client);
        return ok(message, `Activité du bot : **${name}**.`);
    },

    /** Limite de serveurs (+maxserv). @returns true si le bot est reparti. */
    async enforceMax(client, guild) {
        const max = state.maxServers || 0;
        if (!max || client.guilds.cache.size <= max) return false;
        Logger.warn(`[Maxserv] Limite de ${max} serveur(s) atteinte : départ de ${guild.name}.`);
        await guild.leave().catch(() => {});
        return true;
    },

    /** Prévient le propriétaire en privé quand de nouveaux commits sont sur GitHub (+gitupdates on). */
    async checkGit(client) {
        if (!state.gitUpdates) return;
        const options = { timeout: 20_000, cwd: process.cwd(), windowsHide: true };
        await run('git', ['fetch', 'origin', 'main'], options);
        const { stdout } = await run('git', ['log', 'HEAD..FETCH_HEAD', '--format=%h %s'], options);
        const commits = stdout.trim().split('\n').filter(Boolean);
        const newest = commits[0]?.split(' ')[0];
        if (!newest || newest === state.gitNotified) return;
        await this.save({ gitNotified: newest });
        const ownerId = (process.env.BOT_PROPRIETAIRE_ID || (process.env.OWNER_IDS || '').split(',')[0]).trim();
        const owner = await client.users.fetch(ownerId);
        await owner.send({ embeds: [EmbedHelper.info('Mise à jour disponible', `${commits.slice(0, 10).map(c => `\`${c}\``).join('\n').slice(0, 3000)}\n\nRedémarre le bot pour l'installer.`)] });
    },
};

module.exports = BotControl;
