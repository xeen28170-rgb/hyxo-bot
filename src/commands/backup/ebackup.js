'use strict';

const Helpers = require('../../utils/helpers');
const axios = require('axios');
const { mapLimit } = require('../../utils/concurrency');
const { keyStore } = require('../../models/KeyStore');
const { ok, fail, info, sendList } = require('../../utils/commandKit');

const store = keyStore('emoji_backups.json');
const MAX_BACKUPS = 3;
const cleanName = text => String(text || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);

module.exports = {
    name: 'ebackup',
    category: 'backup',
    description: 'Sauvegarde et recrée les emojis du serveur',
    usage: 'create [nom] | load <nom> | delete <nom> | list',
    permissions: ['ManageGuildExpressions'],
    botPermissions: ['ManageGuildExpressions'],
    cooldown: 30,
    async run(_client, message, args) {
        const sub = args[0]?.toLowerCase() || 'list';
        const prefix = `${message.guild.id}:`;
        const saved = store.entries(prefix);
        if (sub === 'list') return sendList(message, 'Sauvegardes d\'emojis', saved.map(([key, b]) => `\`${key.slice(prefix.length)}\` · ${b.emojis.length} emoji(s) · ${Helpers.discordTimestamp(b.at, 'R')}`), { empty: 'Aucune sauvegarde. Crée-en une avec `+ebackup create`.' });
        const name = cleanName(args[1]) || (sub === 'create' ? new Date().toISOString().slice(0, 10) : '');
        const key = prefix + name;
        if (sub === 'create') {
            if (!store.get(key) && saved.length >= MAX_BACKUPS) return fail(message, `Limite de ${MAX_BACKUPS} sauvegardes : supprimes-en une avec \`+ebackup delete <nom>\`.`);
            const results = await mapLimit([...message.guild.emojis.cache.values()], async emoji => {
                const { data } = await axios.get(emoji.imageURL({ size: 128 }), { responseType: 'arraybuffer', timeout: 10_000, maxContentLength: 512_000 });
                const buffer = Buffer.from(data);
                if (buffer.length > 256_000) throw new Error('Image trop lourde');
                return { name: emoji.name, animated: Boolean(emoji.animated), image: buffer.toString('base64') };
            }, 4);
            const emojis = results.filter(r => r.ok).map(r => r.value);
            // Le dossier data est sauvegardé sur Discord, qui limite la taille des fichiers.
            const size = emojis.reduce((total, e) => total + e.image.length, 0);
            if (size > 6_000_000) return fail(message, 'Les emojis de ce serveur sont trop lourds pour une sauvegarde (6 Mo maximum).');
            store.set(key, { at: Date.now(), emojis });
            return ok(message, `Sauvegarde **${name}** créée : ${emojis.length} emoji(s).${results.length - emojis.length ? ` ${results.length - emojis.length} échec(s).` : ''}`);
        }
        const backup = store.get(key);
        if (!backup) return fail(message, 'Sauvegarde introuvable. Regarde `+ebackup list`.');
        if (sub === 'delete' || sub === 'del') {
            store.delete(key);
            return ok(message, `Sauvegarde **${name}** supprimée.`);
        }
        if (sub !== 'load') return fail(message, 'Utilise `create`, `load`, `delete` ou `list`.');
        const missing = backup.emojis.filter(e => !message.guild.emojis.cache.some(x => x.name === e.name));
        if (!missing.length) return ok(message, 'Tous les emojis de la sauvegarde sont déjà là.');
        await info(message, 'Emojis', `Je recrée **${missing.length}** emoji(s), ça peut prendre un moment.`);
        const results = await mapLimit(missing, e => message.guild.emojis.create({ name: e.name, attachment: Buffer.from(e.image, 'base64'), reason: `Sauvegarde ${name}` }), 1);
        const done = results.filter(r => r.ok).length;
        return ok(message, `**${done}** emoji(s) recréé(s).${results.length - done ? ` ${results.length - done} échec(s) : plus de place, ou image refusée.` : ''}`);
    },
};
