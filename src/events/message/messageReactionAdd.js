'use strict';

const { matchesReaction } = require('../../config/emojis');

const GiveawayService = require('../../services/giveawayService');
const ServerTools = require('../../services/serverToolsService');

module.exports = {
    name: 'messageReactionAdd',
    async run(client, reaction, user) {
        if (!user?.bot) await ServerTools.onReaction(client, reaction);
        if (!matchesReaction(reaction.emoji, 'GIVEAWAY') || user?.bot) return;
        await GiveawayService.scheduleRefresh(client, reaction.message);
    },
};
