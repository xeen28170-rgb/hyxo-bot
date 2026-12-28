'use strict';

const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'sticker',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Crée un sticker à partir d\'une image jointe',
    usage: '<nom> [emoji]',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    cooldown: 10,
    async run(_client, message, args) {
        const file = message.attachments.first();
        if (!file) return fail(message, 'Joins une image PNG ou GIF de 512 Ko maximum (320 × 320).');
        if (file.size > 512_000 || !/\.(png|apng|gif|json)$/i.test(file.name || '')) return fail(message, 'Discord demande un PNG ou un GIF de 512 Ko maximum.');
        const tag = args.length > 1 && /\p{Extended_Pictographic}/u.test(args.at(-1)) ? args.at(-1) : null;
        const name = (tag ? args.slice(0, -1) : args).join(' ').slice(0, 30);
        if (name.length < 2) return fail(message, 'Indique un nom de 2 à 30 caractères.');
        try {
            const sticker = await message.guild.stickers.create({ file: file.url, name, tags: tag || '🙂', reason: `Par ${message.author.tag}` });
            return ok(message, `Sticker **${sticker.name}** créé.`);
        } catch {
            return fail(message, 'Discord a refusé ce sticker : vérifie la taille (320 × 320) et les emplacements libres.');
        }
    },
};
