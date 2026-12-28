'use strict';

const { ok, fail, sendList, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'wordreact',
    category: 'gestion',
    description: 'Réagit automatiquement aux messages contenant un mot',
    usage: '<mot> <emoji> | remove <mot> | list',
    permissions: ['ManageGuild'],
    botPermissions: ['AddReactions'],
    async run(client, message, args) {
        const list = message.guildSettings?.config?.wordReacts || [];
        const sub = args[0]?.toLowerCase();
        if (!sub || sub === 'list') return sendList(message, 'Réactions sur mots', list.map(r => `**${r.word}** · ${r.emoji}`), { empty: 'Aucune réaction configurée.', raw: true });
        if (['remove', 'del'].includes(sub)) {
            const word = args.slice(1).join(' ').toLowerCase();
            await setConfig(client, message.guild.id, { 'config.wordReacts': list.filter(r => r.word !== word) });
            return ok(message, `Réaction sur **${word}** supprimée.`);
        }
        const parts = sub === 'add' ? args.slice(1) : args;
        const emoji = parts.at(-1), word = parts.slice(0, -1).join(' ').toLowerCase().trim();
        if (!word || word.length > 50) return fail(message, 'Écris un mot puis un emoji.');
        if (list.length >= 25) return fail(message, '25 réactions maximum.');
        try { await message.react(emoji); } catch { return fail(message, 'Je ne peux pas utiliser cet emoji.'); }
        await setConfig(client, message.guild.id, { 'config.wordReacts': [...list.filter(r => r.word !== word), { word, emoji }] });
        return ok(message, `Je réagirai aux messages contenant **${word}**.`);
    },
};
