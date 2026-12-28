'use strict';

const Sanction = require('../../models/Sanction');
const ModerationService = require('../../services/moderationService');
const { ok } = require('../../utils/commandKit');

module.exports = {
    name: 'clean',
    category: 'automod',
    description: 'Lève tout de suite les sanctions temporaires expirées.',
    usage: '',
    permissions: ['ManageGuild'],
    cooldown: 10,
    async run(client, message) {
        const count = async () => (await Sanction.getExpired()).filter(s => s.guildId === message.guild.id).length;
        const before = await count();
        if (before) await ModerationService.processExpired(client);
        const left = await count();
        return ok(message, before ? `**${before - left}** sanction(s) expirée(s) nettoyée(s).${left ? ` ${left} en attente (membre hors ligne ou permission manquante).` : ''}` : 'Aucune sanction expirée à nettoyer.');
    },
};
