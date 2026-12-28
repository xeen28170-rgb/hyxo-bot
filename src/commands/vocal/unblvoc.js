'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'unblvoc',
    aliases: ['unblv'],
    category: 'vocal',
    description: 'Retire un membre de la blacklist vocale',
    usage: '<membre>',
    permissions: ['MoveMembers'],
    async run(client, message, args) {
        const role = null;
        const target = role || await Helpers.resolveMember(message.guild, args.join(' '));
        const id = target?.id || Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        await setConfig(client, message.guild.id, { $pull: { 'voiceGuard.blacklist': id } });

        return ok(message, `${role ? `<@&${id}>` : `<@${id}>`} peut de nouveau rejoindre les vocaux.`);
    },
};
