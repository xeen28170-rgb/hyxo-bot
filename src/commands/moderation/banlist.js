'use strict';

const Sanction = require('../../models/Sanction');
const Helpers = require('../../utils/helpers');
const { sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'banlist',
    category: 'moderation',
    description: 'Affiche les bannissements en cours, ou l\'historique du bot avec « db »',
    usage: '[db]',
    permissions: ['BanMembers'],
    botPermissions: ['BanMembers'],
    async run(client, message, args) {
        if (args[0]?.toLowerCase() === 'db') {
            const list = (await Sanction.find({ guildId: message.guild.id }))
                .filter(s => ['ban', 'tempban', 'softban'].includes(s.type) && !s.deleted).sort((a, b) => b.createdAt - a.createdAt);
            return sendList(message, 'Historique des bans', list.map(s => `**#${s.caseId}** · <@${s.userId}> · ${s.type} · ${Helpers.discordTimestamp(s.createdAt, 'R')}`), { empty: 'Aucun ban enregistré.' });
        }
        const bans = await message.guild.bans.fetch();
        return sendList(message, 'Bannissements', bans.map(b => `${b.user.tag} (\`${b.user.id}\`)`), { empty: 'Personne n\'est banni.' });
    },
};
