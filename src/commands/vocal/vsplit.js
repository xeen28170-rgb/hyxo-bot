'use strict';

const { randomInt } = require('node:crypto');
const { ChannelType } = require('discord.js');
const Helpers = require('../../utils/helpers');
const { mapLimit } = require('../../utils/concurrency');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'vsplit',
    category: 'vocal',
    description: 'Répartit au hasard les membres d\'un vocal dans les salons d\'une catégorie',
    usage: '<salon vocal> <catégorie>',
    permissions: ['MoveMembers'],
    botPermissions: ['MoveMembers'],
    cooldown: 10,
    async run(_client, message, args) {
        const source = Helpers.resolveChannel(message.guild, args[0]);
        const category = Helpers.resolveCategory(message.guild, args.slice(1).join(' '));
        if (!source?.isVoiceBased?.() || !category) return fail(message, 'Indique un salon vocal puis une catégorie (ID ou nom).');
        const targets = [...category.children.cache.filter(c => c.type === ChannelType.GuildVoice && c.id !== source.id).values()];
        if (!targets.length) return fail(message, 'Aucun autre salon vocal dans cette catégorie.');
        const members = [...source.members.values()];
        if (!members.length) return fail(message, 'Personne dans ce salon.');
        for (let i = members.length - 1; i > 0; i--) {
            const j = randomInt(i + 1);
            [members[i], members[j]] = [members[j], members[i]];
        }
        const results = await mapLimit(members, (m, i) => m.voice.setChannel(targets[i % targets.length], `Répartition par ${message.author.tag}`), 5);
        return ok(message, `**${results.filter(r => r.ok).length}/${results.length}** membre(s) réparti(s) dans **${targets.length}** salon(s).`);
    },
};
