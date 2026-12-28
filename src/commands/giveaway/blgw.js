'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'blgw',
    category: 'giveaway',
    description: 'Empêche un membre de gagner les giveaways du serveur',
    usage: '<@membre> | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const list = message.guildSettings?.config?.giveawayBlacklist || [];
        if (!args[0] || args[0].toLowerCase() === 'list') return sendList(message, 'Blacklist giveaways', list.map(id => `<@${id}>`), { empty: 'Aucun membre blacklisté.' });
        const id = Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        if (list.includes(id)) return fail(message, 'Ce membre est déjà blacklisté.');
        await setConfig(client, message.guild.id, { 'config.giveawayBlacklist': [...list, id] });
        return ok(message, `<@${id}> ne peut plus gagner de giveaway ici.`);
    },
};
