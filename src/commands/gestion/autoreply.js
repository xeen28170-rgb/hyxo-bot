'use strict';

const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');
const { quoted } = require('../../utils/argKit');

module.exports = {
    name: 'autoreply',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Réponse automatique quand un mot est écrit',
    usage: '<mot> <réponse> | <mot> (retire) | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const list = message.guildSettings?.config?.autoReplies || [];
        if (!args.length || args[0].toLowerCase() === 'list') return sendList(message, 'Réponses automatiques', list.map(e => `**${e.word}** → ${e.reply.slice(0, 100)}`), { empty: 'Aucune réponse. Exemple : `+autoreply bonjour Salut et bienvenue !`' });
        const [first, ...rest] = quoted(args.join(' '));
        const word = first.toLowerCase().slice(0, 50);
        const reply = rest.join(' ').trim().slice(0, 1500);
        const others = list.filter(e => e.word !== word);
        if (!reply) {
            if (others.length === list.length) return fail(message, 'Aucune réponse pour ce mot. Ajoute le texte après le mot pour en créer une.');
            await setConfig(client, message.guild.id, { 'config.autoReplies': others });
            return ok(message, `Réponse à **${word}** retirée.`);
        }
        if (others.length >= 50) return fail(message, 'Limite de 50 réponses atteinte.');
        await setConfig(client, message.guild.id, { 'config.autoReplies': [...others, { word, reply }] });
        return ok(message, `Quand quelqu'un écrira **${word}**, je répondrai : ${reply.slice(0, 200)}`);
    },
};
