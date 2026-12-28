'use strict';

const { matchesReaction } = require('../../config/emojis');

const GiveawayService = require('../../services/giveawayService');
const TicketService = require('../../services/ticketService');
const RoleTools = require('../../services/roleToolsService');
const EmbedHelper = require('../../utils/embedBuilder');
const LogDispatcher = require('../../utils/logDispatcher');
const { getGuildSettings } = require('../../utils/guildSettings');
const ServerTools = require('../../services/serverToolsService');

/** Rôles par réaction et log des réactions (ajout ou retrait). */
async function onReactionChange(client, reaction, user, added) {
    await RoleTools.onReaction(client, reaction, user, added);
    const guild = client.guilds.cache.get(reaction.message.guildId);
    const settings = guild && await getGuildSettings(client, guild.id, { create: false });
    // Seulement si un salon dédié est choisi : trop bavard pour le salon de logs principal.
    if (!settings?.logs?.reactionLogs || user.id === client.user.id) return;
    await LogDispatcher.send(guild, 'reactionLogs', EmbedHelper.info(added ? 'Réaction ajoutée' : 'Réaction retirée', `<@${user.id}> · ${reaction.emoji.name}\n[Voir le message](https://discord.com/channels/${guild.id}/${reaction.message.channelId}/${reaction.message.id})`));
}

module.exports = {
    onReactionChange,
    name: 'messageReactionAdd',
    async run(client, reaction, user) {
        if (!user?.bot) {
            await ServerTools.onReaction(client, reaction);
            await TicketService.onStar(reaction, user);
        }
        await onReactionChange(client, reaction, user, true);
        if (!matchesReaction(reaction.emoji, 'GIVEAWAY') || user?.bot) return;
        await GiveawayService.scheduleRefresh(client, reaction.message);
    },
};
