'use strict';

const { matchesReaction } = require('../../config/emojis');
const GiveawayService = require('../../services/giveawayService');
const ServerTools = require('../../services/serverToolsService');
const { onReactionChange } = require('./messageReactionAdd');

module.exports = {
    name: 'messageReactionRemove',
    async run(client, reaction, user) {
        if (!user?.bot) await ServerTools.onReaction(client, reaction);
        await onReactionChange(client, reaction, user, false);
        if (!matchesReaction(reaction.emoji, 'GIVEAWAY') || user?.bot) return;
        await GiveawayService.scheduleRefresh(client, reaction.message);
    },
};
