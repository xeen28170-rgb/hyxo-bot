'use strict';

const Helpers = require('../../utils/helpers');
const { keyStore } = require('../../models/KeyStore');
const { fail, info } = require('../../utils/commandKit');

const loves = keyStore('loves.json');
const DAY = 86_400_000;

module.exports = {
    name: 'love',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Envoie un love à un membre (une fois par jour)',
    usage: '[membre]',
    cooldown: 3,
    async run(_client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args.join(' '));
        const total = id => loves.get(`${message.guild.id}:${id}`)?.count || 0;
        if (!args.length) return info(message, 'Love', `Tu as reçu **${total(message.author.id)}** love(s).`);
        if (!member) return fail(message, 'Membre introuvable.');
        if (member.id === message.author.id || member.user.bot) return fail(message, 'Choisis un autre membre.');
        const key = `${message.guild.id}:${member.id}`;
        const data = loves.get(key) || { count: 0, givers: {} };
        if (Date.now() - (data.givers[message.author.id] || 0) < DAY) return fail(message, 'Tu as déjà envoyé un love à ce membre aujourd\'hui.');
        const givers = Object.fromEntries(Object.entries(data.givers).filter(([, at]) => Date.now() - at < DAY));
        loves.set(key, { count: data.count + 1, givers: { ...givers, [message.author.id]: Date.now() } });
        return info(message, 'Love', `<@${message.author.id}> envoie un love à <@${member.id}>, qui en a maintenant **${data.count + 1}**.`);
    },
};
