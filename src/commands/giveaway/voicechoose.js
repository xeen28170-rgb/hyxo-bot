'use strict';

const Helpers = require('../../utils/helpers');
const { randomInt } = require('node:crypto');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'voicechoose',
    category: 'giveaway',
    description: 'Tire au sort un membre d\'un salon vocal',
    usage: '[salon ou @membre]',
    permissions: ['ManageMessages'],
    cooldown: 3,
    async run(_client, message, args) {
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        const channel = args.length ? Helpers.resolveChannel(message.guild, args.join(' ')) || member?.voice.channel : member.voice.channel;
        if (!channel?.isVoiceBased?.() || !channel.permissionsFor(message.member)?.has('ViewChannel')) return fail(message, 'Rejoins un vocal, ou indique un salon vocal.');
        const people = channel.members.filter(m => !m.user.bot);
        if (!people.size) return fail(message, 'Personne dans ce vocal.');
        const winner = [...people.values()][randomInt(people.size)];
        return info(message, 'Tirage vocal', `<@${winner.id}> est tiré au sort parmi **${people.size}** membre(s) de <#${channel.id}>.`);
    },
};
