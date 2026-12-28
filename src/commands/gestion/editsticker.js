'use strict';

const { ok, fail } = require('../../utils/commandKit');
const { quoted } = require('../../utils/argKit');

module.exports = {
    name: 'editsticker',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Modifie un sticker du serveur',
    usage: '<sticker> <nom/description/emoji> <valeur>',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    async run(_client, message, args) {
        const parts = quoted(args.join(' '));
        const index = parts.findIndex((p, i) => i > 0 && /^(nom|name|description|emoji|tags)$/i.test(p));
        const value = parts.slice(index + 1).join(' ').trim();
        if (index < 1 || !value) return fail(message, 'Exemple : `+editsticker MonSticker nom NouveauNom`');
        const wanted = parts.slice(0, index).join(' ').toLowerCase();
        const stickers = await message.guild.stickers.fetch();
        const sticker = stickers.find(s => s.id === wanted || s.name.toLowerCase() === wanted);
        if (!sticker) return fail(message, 'Sticker introuvable sur ce serveur.');
        const option = parts[index].toLowerCase();
        if (['nom', 'name'].includes(option)) await sticker.edit({ name: value.slice(0, 30) });
        else if (option === 'description') await sticker.edit({ description: value.slice(0, 100) });
        else await sticker.edit({ tags: value });
        return ok(message, `Sticker **${sticker.name}** mis à jour.`);
    },
};
