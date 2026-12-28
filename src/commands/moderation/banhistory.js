'use strict';

const Sanction = require('../../models/Sanction');
const Helpers = require('../../utils/helpers');
const { modTarget } = require('../../utils/modTarget');
const { sendList } = require('../../utils/commandKit');

const BAN_TYPES = new Set(['ban', 'tempban', 'softban', 'unban']);

module.exports = {
    name: 'banhistory',
    category: 'moderation',
    description: 'Affiche l\'historique des bans d\'un membre',
    usage: '<membre | ID>',
    permissions: ['BanMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const list = (await Sanction.find({ guildId: message.guild.id, userId: target.id }))
            .filter(s => BAN_TYPES.has(s.type) && !s.deleted).sort((a, b) => b.createdAt - a.createdAt);
        return sendList(message, `Bans de ${target.tag}`, list.map(s => `**#${s.caseId}** · ${s.type} · ${Helpers.discordTimestamp(s.createdAt, 'R')} · <@${s.moderatorId}>\n${s.reason || 'Aucune raison'}`), { empty: 'Aucun ban enregistré par le bot.', perPage: 8 });
    },
};
