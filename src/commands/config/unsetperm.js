'use strict';

const Helpers = require('../../utils/helpers');
const { LEVEL_KEYS } = require('../../utils/commandPermissions');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'unsetperm',
    category: 'config',
    description: 'Retire un rôle d\'un palier, ou l\'accès à une commande',
    usage: '<1-9|gs|gp|ga|commande> <@rôle/membre>',
    permissions: ['Administrator'],
    async run(client, message, args) {
        const level = args[0]?.toLowerCase();
        if (!LEVEL_KEYS.includes(level)) return client.commands.get('set-perm').run(client, message, ['del', ...args]);
        const role = Helpers.resolveRole(message.guild, args.slice(1).join(' '));
        const levels = message.guildSettings?.config?.permLevels || {};
        if (!role || !levels[level]?.includes(role.id)) return fail(message, 'Ce rôle n\'est pas dans ce palier.');
        await setConfig(client, message.guild.id, { [`config.permLevels.${level}`]: levels[level].filter(id => id !== role.id) });
        return ok(message, `<@&${role.id}> retiré du palier **${level}**.`);
    },
};
