'use strict';

/** Embeds et containers enregistrés par serveur, et dernier brouillon de chaque membre. */

const { MessageFlags } = require('discord.js');
const { keyStore } = require('../models/KeyStore');
const { ok, fail, sendList, canRead } = require('../utils/commandKit');
const Helpers = require('../utils/helpers');

const store = keyStore('saved_embeds.json');
const drafts = new Map();
const MAX = 50;
const NAMES = { embed: 'embed', container: 'container' };
const CONTAINER = 17;

const cleanName = text => String(text || '').toLowerCase().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 32);
const json = value => JSON.parse(JSON.stringify(value?.toJSON?.() ?? value));

const SavedEmbeds = {
    cleanName,
    payload: (kind, data) => (kind === 'embed'
        ? { embeds: [data], allowedMentions: { parse: [] }, raw: true }
        : { components: [data], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] }, raw: true }),
    remember(message, kind, data) {
        if (drafts.size > 500) drafts.clear();
        drafts.set(`${message.guild.id}:${message.author.id}:${kind}`, json(data));
    },
    get: (guildId, kind, name) => store.get(`${guildId}:${kind}:${cleanName(name)}`),
    list: (guildId, kind) => store.entries(`${guildId}:${kind}:`).map(([key]) => key.split(':')[2]),

    /** Contenu à enregistrer : le message auquel on répond, sinon le dernier créé par la personne. */
    async source(message, kind) {
        if (message.reference?.messageId) {
            const target = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
            const found = kind === 'embed' ? target?.embeds?.[0] : target?.components?.find(c => c.type === CONTAINER);
            return found ? json(found.data && kind === 'embed' ? found.data : found) : null;
        }
        return drafts.get(`${message.guild.id}:${message.author.id}:${kind}`) || null;
    },
    async save(message, kind, args) {
        const name = cleanName(args[0]);
        if (!name) return fail(message, 'Indique un nom (lettres, chiffres, tirets).');
        const data = await this.source(message, kind);
        if (!data) return fail(message, `Réponds au message qui contient l'${kind === 'embed' ? 'embed' : 'élément'}, ou crées-en un d'abord.`);
        const names = this.list(message.guild.id, kind);
        if (!names.includes(name) && names.length >= MAX) return fail(message, `Limite de ${MAX} atteinte : supprimes-en un d'abord.`);
        store.set(`${message.guild.id}:${kind}:${name}`, data);
        return ok(message, `${kind === 'embed' ? 'Embed' : 'Container'} **${name}** enregistré.`);
    },
    async load(message, kind, args) {
        const data = this.get(message.guild.id, kind, args[0]);
        if (!data) return fail(message, `Aucun ${NAMES[kind]} avec ce nom.`);
        const channel = args[1] ? Helpers.resolveChannel(message.guild, args[1]) : message.channel;
        if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
        if (!canRead(message.member, channel) || !channel.permissionsFor(message.member).has('SendMessages')) return fail(message, 'Tu ne peux pas écrire dans ce salon.');
        await channel.send(this.payload(kind, data));
        this.remember(message, kind, data);
        return channel.id === message.channel.id ? null : ok(message, `Envoyé dans <#${channel.id}>.`);
    },
    rename(message, kind, args) {
        const [from, to] = [cleanName(args[0]), cleanName(args[1])];
        const data = this.get(message.guild.id, kind, from);
        if (!data || !to) return fail(message, data ? 'Indique le nouveau nom.' : `Aucun ${NAMES[kind]} avec ce nom.`);
        if (from !== to && this.get(message.guild.id, kind, to)) return fail(message, 'Ce nouveau nom est déjà pris.');
        store.delete(`${message.guild.id}:${kind}:${from}`);
        store.set(`${message.guild.id}:${kind}:${to}`, data);
        return ok(message, `**${from}** s'appelle maintenant **${to}**.`);
    },
    remove(message, kind, args) {
        return store.delete(`${message.guild.id}:${kind}:${cleanName(args[0])}`) ? ok(message, `**${cleanName(args[0])}** supprimé.`) : fail(message, `Aucun ${NAMES[kind]} avec ce nom.`);
    },
    clear(message, kind) {
        const names = this.list(message.guild.id, kind);
        for (const name of names) store.delete(`${message.guild.id}:${kind}:${name}`);
        return ok(message, `**${names.length}** ${NAMES[kind]}(s) supprimé(s).`);
    },
    show(message, kind) {
        return sendList(message, kind === 'embed' ? 'Embeds enregistrés' : 'Containers enregistrés', this.list(message.guild.id, kind).map(n => `\`${n}\``), { empty: 'Rien d\'enregistré.' });
    },
};

module.exports = SavedEmbeds;
