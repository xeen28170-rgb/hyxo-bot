'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');
const { keyStore } = require('../../models/KeyStore');

const notes = keyStore('notes.json');


module.exports = {
    name: 'delnote',
    category: 'moderation',
    description: 'Supprime une note d\'un membre',
    usage: '<membre> <noteID>',
    permissions: ['ModerateMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const key = `${message.guild.id}:${target.id}`;
        const id = parseInt(args[1], 10);
        const list = notes.get(key) || [];
        if (!list.some(n => n.id === id)) return fail(message, 'Note introuvable. `+notes @membre` affiche les numéros.');
        notes.set(key, list.filter(n => n.id !== id));
        return ok(message, `Note **#${id}** supprimée.`);
    },
};
