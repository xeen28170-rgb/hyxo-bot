'use strict';

/** Commandes d'amusement : GIF, tirages et textes. */

const axios = require('axios');
const { randomInt, createHash } = require('node:crypto');
const EmbedHelper = require('../utils/embedBuilder');
const Helpers = require('../utils/helpers');
const { fail } = require('../utils/commandKit');

const ACTIONS = {
    cry: ['{a} pleure', '{a} pleure à cause de {b}'], happy: ['{a} est heureux', '{a} est heureux avec {b}'],
    smile: ['{a} sourit', '{a} sourit à {b}'], hug: [null, '{a} fait un câlin à {b}'], kiss: [null, '{a} fait un bisou à {b}'],
    pat: [null, '{a} tapote la tête de {b}'], punch: [null, '{a} met un coup de poing à {b}'], slap: [null, '{a} gifle {b}'],
};

const TITLES = { cry: 'Pleurs', happy: 'Joie', smile: 'Sourire', hug: 'Câlin', kiss: 'Bisou', pat: 'Tapotement', punch: 'Coup de poing', slap: 'Gifle' };

const Fun = {
    pick: list => list[randomInt(list.length)],

    /** Pourcentage stable sur la journée pour une même demande (sinon il suffirait de retaper la commande). */
    percent(...parts) {
        const seed = [...parts, new Date().toISOString().slice(0, 10)].join(':');
        return createHash('sha256').update(seed).digest().readUInt32BE(0) % 101;
    },

    async gif(message, args, kind) {
        const target = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : null;
        const [alone, withTarget] = ACTIONS[kind];
        if (args.length && !target) return fail(message, 'Membre introuvable.');
        if (!target && !alone) return fail(message, 'Mentionne un membre.');
        if (target?.id === message.author.id && !alone) return fail(message, 'Choisis quelqu\'un d\'autre que toi.');
        const text = (target && target.id !== message.author.id ? withTarget : alone).replace('{a}', `<@${message.author.id}>`).replace('{b}', `<@${target?.id}>`);
        const embed = EmbedHelper.info(TITLES[kind], `${text}.`);
        const url = await axios.get(`https://nekos.best/api/v2/${kind}`, { timeout: 6_000, headers: { 'User-Agent': 'HyxoBot (https://github.com/xeen28170-rgb/hyxo-bot)' } })
            .then(({ data }) => data?.results?.[0]?.url).catch(() => null);
        if (/^https:\/\/nekos\.best\//.test(url || '')) embed.setImage(url);
        return message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
    },
};

module.exports = Fun;
