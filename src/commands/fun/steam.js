'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const axios = require('axios');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'steam',
    category: 'fun',
    description: 'Cherche un jeu sur Steam',
    usage: '<jeu>',
    cooldown: 5,
    async run(_client, message, args) {
        const term = args.join(' ').trim().slice(0, 100);
        if (!term) return fail(message, 'Indique le nom d\'un jeu.');
        const found = await axios.get('https://store.steampowered.com/api/storesearch/', { params: { term, l: 'french', cc: 'FR' }, timeout: 10_000 }).then(({ data }) => data?.items || []).catch(() => null);
        if (!found) return fail(message, 'Steam ne répond pas. Réessaie plus tard.');
        const [game, ...others] = found.filter(item => Number.isInteger(item.id));
        if (!game) return fail(message, 'Aucun jeu trouvé.');
        const price = game.price ? `${(game.price.final / 100).toFixed(2).replace('.', ',')} €${game.price.initial > game.price.final ? ` (au lieu de ${(game.price.initial / 100).toFixed(2).replace('.', ',')} €)` : ''}` : 'Gratuit ou non vendu';
        const embed = EmbedHelper.info(game.name, [
            `**Prix** · ${price}`,
            game.metascore ? `**Metacritic** · ${game.metascore}/100` : null,
            `[Page Steam](https://store.steampowered.com/app/${game.id})`,
            others.length ? `\n**Autres résultats** · ${others.slice(0, 4).map(o => `[${o.name}](https://store.steampowered.com/app/${o.id})`).join(', ')}` : null,
        ].filter(Boolean).join('\n'));
        if (/^https:\/\//.test(game.tiny_image || '')) embed.setImage(game.tiny_image);
        return message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
    },
};
