'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'vwl',
    category: 'vocal',
    description: 'Ajoute un membre ou un rôle à la whitelist vocale',
    usage: '[membre]',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const list = message.guildSettings?.voiceGuard?.whitelist || [];
        if (!args[0]) return sendList(message, 'Liste', list.map(id => (message.guild.roles.cache.has(id) ? `<@&${id}>` : `<@${id}>`)), { empty: 'La liste est vide.' });
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        const target = role || await Helpers.resolveMember(message.guild, args.join(' '));
        const id = target?.id || Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        await setConfig(client, message.guild.id, { $addToSet: { 'voiceGuard.whitelist': id } });

        return ok(message, `${role ? `<@&${id}>` : `<@${id}>`} est dans la whitelist vocale.`);
    },
};
