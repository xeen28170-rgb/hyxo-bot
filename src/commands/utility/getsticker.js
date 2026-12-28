'use strict';

const { StickerFormatType } = require('discord.js');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'getsticker',
    category: 'utility',
    description: 'Récupère un sticker (par nom, ou en répondant à un message)',
    usage: '<nom>',
    async run(_client, message, args) {
        const replied = message.reference ? await message.fetchReference().catch(() => null) : null;
        const name = args.join(' ').toLowerCase();
        const sticker = message.stickers.first() || replied?.stickers.first() || (name && message.guild.stickers.cache.find(s => s.id === name || s.name.toLowerCase() === name));
        if (!sticker) return fail(message, 'Sticker introuvable. Donne son nom ou réponds à un message qui en contient un.');
        return info(message, sticker.name, `**ID** · \`${sticker.id}\`\n[Ouvrir le sticker](${sticker.url})`, { image: sticker.format === StickerFormatType.Lottie ? undefined : sticker.url });
    },
};
