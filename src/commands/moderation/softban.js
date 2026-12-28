'use strict';

const Sanction = require('../../models/Sanction');
const ModerationService = require('../../services/moderationService');
const LogDispatcher = require('../../utils/logDispatcher');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'softban',
    category: 'moderation',
    description: 'Bannit puis débannit un membre pour effacer ses messages récents',
    usage: '<membre> [raison]',
    permissions: ['BanMembers'],
    botPermissions: ['BanMembers'],
    cooldown: 5,
    async run(client, message, args) {
        const target = await modTarget(client, message, args);
        if (!target) return;
        if (!target.member) return fail(message, 'Ce membre n\'est pas sur le serveur.');
        if (!target.member.bannable) return fail(message, 'Je ne peux pas bannir ce membre (rôle trop haut).');
        const reason = args.slice(1).join(' ') || 'Aucune raison fournie';
        LogDispatcher.markModerationAction(message.guild.id, 'ban', target.id);
        await message.guild.members.ban(target.id, { reason: `Softban | ${message.author.tag} | ${reason}`, deleteMessageSeconds: 86_400 });
        LogDispatcher.markModerationAction(message.guild.id, 'unban', target.id);
        await message.guild.members.unban(target.id, 'Fin du softban');
        const sanction = await ModerationService.createSanction({ guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, type: 'softban', reason });
        await Sanction.updateOne({ _id: sanction._id }, { active: false });
        await ModerationService.sendModLog(client, message.guild, sanction, target.user, message.author, message.guildSettings);
        return ok(message, `**${target.tag}** a été expulsé et ses messages des dernières 24 h supprimés. Il peut revenir avec une invitation.\n**Raison** — ${reason}`);
    },
};
