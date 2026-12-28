'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'unblgw',
    category: 'giveaway',
    description: 'Retire un membre de la blacklist des giveaways',
    usage: '<@membre>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const list = message.guildSettings?.config?.giveawayBlacklist || [];
        const id = Helpers.resolveUserId(args[0]);
        if (!list.includes(id)) return fail(message, 'Ce membre n\'est pas blacklisté.');
        await setConfig(client, message.guild.id, { 'config.giveawayBlacklist': list.filter(x => x !== id) });
        return ok(message, `<@${id}> peut de nouveau gagner des giveaways.`);
    },
};
