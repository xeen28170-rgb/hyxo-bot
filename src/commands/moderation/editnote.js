'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');
const { keyStore } = require('../../models/KeyStore');

const notes = keyStore('notes.json');


module.exports = {
    name: 'editnote',
    category: 'moderation',
    description: 'Modifie une note d\'un membre',
    usage: '<membre> <noteID> <texte>',
    permissions: ['ModerateMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const key = `${message.guild.id}:${target.id}`;
        const id = parseInt(args[1], 10);
        const text = args.slice(2).join(' ').trim();
        const list = notes.get(key) || [];
        if (!list.some(n => n.id === id)) return fail(message, 'Note introuvable. `+notes @membre` affiche les numéros.');
        if (!text) return fail(message, 'Écris le nouveau texte.');
        notes.set(key, list.map(n => (n.id === id ? { ...n, text: text.slice(0, 500) } : n)));
        return ok(message, `Note **#${id}** modifiée.`);
    },
};
