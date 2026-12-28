'use strict';

const { randomInt } = require('node:crypto');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'choose',
    category: 'giveaway',
    description: 'Choisit au hasard entre plusieurs options, ou parmi les réactions d\'un message',
    usage: '<choix1> | <choix2> | … ou <ID du message>',
    async run(client, message, args) {
        const choices = args.join(' ').split('|').map(c => c.trim()).filter(Boolean);
        if (choices.length > 1) return message.channel.send({ embeds: [EmbedHelper.info('Mon choix', choices[randomInt(choices.length)].slice(0, 1000))], allowedMentions: { parse: [] } });
        const msgId = args[0];
        if (!msgId) return message.channel.send({ embeds: [EmbedHelper.error('Veuillez fournir l\'ID du message.')] });

        const msg = await message.channel.messages.fetch(msgId).catch(() => null);
        if (!msg) return message.channel.send({ embeds: [EmbedHelper.error('Message introuvable dans ce salon.')] });

        const reactions = msg.reactions.cache;
        if (!reactions.size) return message.channel.send({ embeds: [EmbedHelper.error('Aucune réaction sur ce message.')] });

        const users = new Set();
        for (const reaction of reactions.values()) {
            const reactors = await reaction.users.fetch();
            reactors.forEach(u => { if (!u.bot) users.add(u.id); });
        }

        if (!users.size) return message.channel.send({ embeds: [EmbedHelper.error('Aucun participant trouvé.')] });

        const winner = Array.from(users)[randomInt(users.size)];
        await message.channel.send({ content: `🎉 Le gagnant du tirage au sort est : <@${winner}> !` });
    },
};
