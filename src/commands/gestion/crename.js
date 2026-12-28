'use strict';

const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'crename',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Renomme le salon actuel',
    usage: '<nom>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels'],
    cooldown: 5,
    async run(_client, message, args) {
        const name = args.join(' ').trim().slice(0, 100);
        if (!name) return fail(message, 'Indique le nouveau nom.');
        const before = message.channel.name;
        await message.channel.setName(name, `Par ${message.author.tag}`);
        return ok(message, `**${before}** s'appelle maintenant **${message.channel.name}**. Discord limite à 2 changements de nom toutes les 10 minutes.`);
    },
};
