'use strict';

const Sanction = require('../../models/Sanction');
const ModerationService = require('../../services/moderationService');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'editban',
    category: 'moderation',
    description: 'Modifie la raison d\'un ban dans l\'historique du bot',
    usage: '<ID> <raison>',
    permissions: ['BanMembers'],
    botPermissions: ['BanMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const reason = args.slice(1).join(' ').trim().slice(0, 500);
        if (!reason) return fail(message, 'Écris la nouvelle raison.');
        if (!await message.guild.bans.fetch(target.id).catch(() => null)) return fail(message, 'Cet utilisateur n\'est pas banni.');
        const record = (await Sanction.find({ guildId: message.guild.id, userId: target.id, active: true })).filter(s => ['ban', 'tempban'].includes(s.type)).at(-1);
        if (record) await Sanction.updateOne({ _id: record._id }, { reason });
        else await ModerationService.createSanction({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, type: 'ban', reason });
        return ok(message, `Raison du ban de **${target.tag}** modifiée dans \`+baninfo\`. Discord ne permet pas de changer celle affichée dans ses paramètres.`);
    },
};
