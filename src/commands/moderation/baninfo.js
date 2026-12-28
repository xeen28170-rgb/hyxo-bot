'use strict';

const Sanction = require('../../models/Sanction');
const Helpers = require('../../utils/helpers');
const { modTarget } = require('../../utils/modTarget');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'baninfo',
    category: 'moderation',
    description: 'Affiche les informations du ban en cours d\'un utilisateur',
    usage: '<ID>',
    permissions: ['BanMembers'],
    botPermissions: ['BanMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const ban = await message.guild.bans.fetch(target.id).catch(() => null);
        if (!ban) return fail(message, 'Cet utilisateur n\'est pas banni.');
        const record = (await Sanction.find({ guildId: message.guild.id, userId: target.id, active: true }))
            .filter(s => ['ban', 'tempban'].includes(s.type)).sort((a, b) => b.createdAt - a.createdAt)[0];
        return info(message, `Ban de ${ban.user.tag}`, [
            `**ID** · \`${ban.user.id}\``,
            `**Raison** · ${record?.reason || ban.reason || 'aucune'}`,
            record ? `**Modérateur** · <@${record.moderatorId}>` : null,
            record ? `**Date** · ${Helpers.discordTimestamp(record.createdAt, 'f')}` : null,
            record?.expiresAt ? `**Fin** · ${Helpers.discordTimestamp(record.expiresAt, 'R')}` : null,
        ].filter(Boolean).join('\n'));
    },
};
