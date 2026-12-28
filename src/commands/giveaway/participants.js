'use strict';

const Giveaway = require('../../models/Giveaway');
const GiveawayService = require('../../services/giveawayService');
const { mapLimit } = require('../../utils/concurrency');
const { usedName, fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'participants',
    aliases: ['eligibles'],
    category: 'giveaway',
    description: 'Affiche les participants d\'un giveaway',
    usage: '<ID du message>',
    permissions: ['ManageMessages'],
    cooldown: 5,
    async run(client, message, args) {
        const giveaway = await Giveaway.findOne({ messageId: args[0]?.split('/').pop() || '-', guildId: message.guild.id });
        if (!giveaway) return fail(message, 'Giveaway introuvable avec cet ID.');
        let ids = await GiveawayService.participants(client, giveaway);
        const eligibles = usedName(client, message) === 'eligibles';
        if (eligibles) {
            const banned = new Set([...(giveaway.blacklist || []), ...(message.guildSettings?.config?.giveawayBlacklist || [])]);
            const checks = await mapLimit(ids, async id => !banned.has(id) && GiveawayService.meetsRequirements(message.guild, giveaway, id), 5);
            ids = ids.filter((_, i) => checks[i].value);
        }
        return sendList(message, `${eligibles ? 'Éligibles' : 'Participants'} · ${giveaway.prize}`, ids.map(id => `<@${id}>`), { empty: eligibles ? 'Aucun participant éligible.' : 'Aucun participant.', perPage: 25 });
    },
};
