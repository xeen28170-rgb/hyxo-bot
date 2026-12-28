'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');
const { keyStore } = require('../../models/KeyStore');

const notes = keyStore('notes.json');


module.exports = {
    name: 'addnote',
    category: 'moderation',
    description: 'Ajoute une note du staff à un membre',
    usage: '<membre> <note>',
    permissions: ['ModerateMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args);
        if (!target) return;
        const text = args.slice(1).join(' ').trim();
        if (!text) return fail(message, 'Écris le texte de la note.');
        const key = `${message.guild.id}:${target.id}`;
        const list = notes.get(key) || [];
        if (list.length >= 50) return fail(message, 'Ce membre a déjà 50 notes.');
        const id = Math.max(0, ...list.map(n => n.id)) + 1;
        notes.set(key, [...list, { id, text: text.slice(0, 500), by: message.author.id, at: Date.now() }]);
        return ok(message, `Note **#${id}** ajoutée à **${target.tag}**.`);
    },
};
