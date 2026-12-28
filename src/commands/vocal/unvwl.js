'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'unvwl',
    category: 'vocal',
    description: 'Retire un membre ou un rôle de la whitelist vocale',
    usage: '<membre>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        const target = role || await Helpers.resolveMember(message.guild, args.join(' '));
        const id = target?.id || Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        await setConfig(client, message.guild.id, { $pull: { 'voiceGuard.whitelist': id } });

        return ok(message, `${role ? `<@&${id}>` : `<@${id}>`} n'est plus dans la whitelist vocale.`);
    },
};
