'use strict';

const { AuditLogEvent } = require('discord.js');
const Invites = require('../../services/inviteService');
const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'inviteCreate',
    async run(client, invite) {
        Invites.onCreate(invite);
        const guild = client.guilds.cache.get(invite.guild?.id);
        if (!guild || await LogDispatcher.isSelfAuditAction(client, guild, AuditLogEvent.InviteCreate)) return;
        await LogDispatcher.send(guild, 'inviteLogs', EmbedHelper.info('Invitation créée', `Code \`${invite.code}\` par ${invite.inviterId ? `<@${invite.inviterId}>` : 'inconnu'} dans <#${invite.channelId}>\n${invite.maxUses ? `${invite.maxUses} utilisation(s) maximum` : 'Utilisations illimitées'} · ${invite.maxAge ? `expire <t:${Math.floor(Date.now() / 1000) + invite.maxAge}:R>` : 'n\'expire pas'}`));
    },
};
