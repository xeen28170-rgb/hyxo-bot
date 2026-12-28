'use strict';

const Helpers = require('../../utils/helpers');
const Extras = require('../../services/serverExtrasService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'clearafk',
    category: 'utility',
    description: 'Retire le statut AFK d\'un membre',
    usage: '[@membre]',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        return Extras.clearAfk(message.guild.id, member.id) ? ok(message, `<@${member.id}> n'est plus AFK.`) : fail(message, 'Ce membre n\'est pas AFK.');
    },
};
