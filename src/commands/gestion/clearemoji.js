'use strict';

const axios = require('axios');
const { mapLimit } = require('../../utils/concurrency');
const { createHash } = require('node:crypto');
const { ok } = require('../../utils/commandKit');

module.exports = {
    name: 'clearemoji',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime les emojis en double (même image), en gardant le plus ancien',
    usage: '',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    cooldown: 60,
    async run(_client, message) {
        const emojis = [...message.guild.emojis.cache.values()].filter(e => !e.managed).sort((a, b) => a.createdTimestamp - b.createdTimestamp);
        const hashes = await mapLimit(emojis, async emoji => {
            const { data } = await axios.get(emoji.imageURL({ size: 64 }), { responseType: 'arraybuffer', timeout: 10_000, maxContentLength: 2_000_000 });
            return createHash('sha256').update(Buffer.from(data)).digest('hex');
        }, 4);
        const seen = new Set();
        const doubles = emojis.filter((_, i) => {
            const hash = hashes[i]?.ok && hashes[i].value;
            if (!hash) return false; // image illisible : on ne supprime jamais dans le doute
            if (seen.has(hash)) return true;
            seen.add(hash);
            return false;
        });
        if (!doubles.length) return ok(message, 'Aucun emoji en double.');
        const results = await mapLimit(doubles, e => e.delete(`Doublon, par ${message.author.tag}`), 2);
        return ok(message, `**${results.filter(r => r.ok).length}** emoji(s) en double supprimé(s) : ${doubles.map(e => e.name).join(', ').slice(0, 1500)}`);
    },
};
