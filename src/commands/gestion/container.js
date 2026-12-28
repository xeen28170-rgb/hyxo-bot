'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const SavedEmbeds = require('../../services/savedEmbedService');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'container',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Crée un container (panneau moderne) avec texte, image et bouton',
    usage: '<titre> | <texte> | [lien image] | [label=lien]',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const parts = args.join(' ').split('|').map(s => s.trim()).filter(Boolean);
        if (parts.length < 2) return fail(message, 'Exemple : `+container Bienvenue | Lis les règles | https://site.fr/image.png | Site=https://site.fr`');
        const [title, text, ...extras] = parts;
        const components = [{ type: 10, content: `## ${title.slice(0, 200)}\n${text.slice(0, 3500)}` }];
        const buttons = [];
        for (const extra of extras) {
            const button = /^([^=]{1,80})=(https:\/\/\S+)$/.exec(extra);
            if (button) buttons.push({ type: 2, style: 5, label: button[1], url: button[2] });
            else if (/^https:\/\/\S+$/.test(extra)) components.push({ type: 12, items: [{ media: { url: extra } }] });
            else components.push({ type: 14 }, { type: 10, content: extra.slice(0, 1000) });
        }
        if (buttons.length) components.push({ type: 1, components: buttons.slice(0, 5) });
        const data = { type: 17, accent_color: EmbedHelper.Colors.PRIMARY, components };
        await message.channel.send(SavedEmbeds.payload('container', data));
        return SavedEmbeds.remember(message, 'container', data);
    },
};
