'use strict';

const Helpers = require('../../utils/helpers');
const Fun = require('../../services/funService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'rate',
    category: 'fun',
    description: 'Donne une note au hasard à un membre',
    usage: '[@membre]',
    async run(_client, message, args) {
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        return info(message, 'Note du jour', `Je donne **${Math.round(Fun.percent('rate', member.id) / 10)}/10** à <@${member.id}>.`);
    },
};
