'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'unblbot',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Autorise de nouveau un bot interdit',
    usage: '<ID du bot>',
    serverOwnerOnly: true,
    async run(client, message, args) {
        const list = message.guildSettings?.config?.blockedBots || [];
        const id = Helpers.resolveUserId(args[0]);
        if (!list.includes(id)) return fail(message, 'Ce bot n\'est pas interdit.');
        await setConfig(client, message.guild.id, { 'config.blockedBots': list.filter(x => x !== id) });
        return ok(message, `<@${id}> peut de nouveau rejoindre.`);
    },
};
