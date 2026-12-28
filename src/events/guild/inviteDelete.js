'use strict';

const Invites = require('../../services/inviteService');
const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'inviteDelete',
    async run(client, invite) {
        Invites.onDelete(invite);
        const guild = client.guilds.cache.get(invite.guild?.id);
        if (guild) await LogDispatcher.send(guild, 'inviteLogs', EmbedHelper.info('Invitation supprimée', `Code \`${invite.code}\` dans <#${invite.channelId}>`));
    },
};
