'use strict';

const Helpers = require('../../utils/helpers');
const Invites = require('../../services/inviteService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'invites',
    category: 'utility',
    helpCategory: 'community',
    description: 'Affiche le nombre d\'invitations d\'un membre',
    usage: '[@membre]',
    async run(_client, message, args) {
        const id = args.length ? Helpers.resolveUserId(args[0]) || (await Helpers.resolveMember(message.guild, args.join(' ')))?.id : message.author.id;
        if (!id) return fail(message, 'Membre introuvable.');
        const { joins, left, bonus, total } = Invites.count(message.guild.id, id);
        return info(message, 'Invitations', `<@${id}> a **${total}** invitation(s).\n\n**Arrivées** · ${joins}\n**Repartis** · ${left}\n**Bonus** · ${bonus}`);
    },
};
