'use strict';

const Sanction = require('../../models/Sanction');
const ModerationService = require('../../services/moderationService');
const Helpers = require('../../utils/helpers');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail, setConfig } = require('../../utils/commandKit');

const MAX = 28 * 86_400_000;

module.exports = {
    name: 'timeout',
    category: 'moderation_config',
    description: 'Exclut temporairement un membre, ou choisit si +mute utilise le timeout Discord (on/off)',
    usage: '<membre> <durée | off> [raison]  |  <on/off>',
    permissions: ['ModerateMembers'],
    botPermissions: ['ModerateMembers'],
    async run(client, message, args) {
        const status = args[0]?.toLowerCase();
        if (['on', 'off'].includes(status)) {
            if (!message.member.permissions.has('ManageGuild')) return fail(message, 'Il faut la permission Gérer le serveur.');
            await setConfig(client, message.guild.id, { 'moderation.useTimeout': status === 'on' });
            return ok(message, status === 'on' ? '`+mute` utilise maintenant le timeout Discord (28 jours maximum).' : '`+mute` utilise maintenant le rôle mute configuré.');
        }
        const target = await modTarget(client, message, args);
        if (!target) return;
        if (!target.member?.moderatable) return fail(message, 'Je ne peux pas exclure ce membre (rôle trop haut ou absent du serveur).');

        if (args[1]?.toLowerCase() === 'off') {
            await target.member.timeout(null, `Par ${message.author.tag}`);
            for (const s of await Sanction.find({ guildId: message.guild.id, userId: target.id, active: true })) {
                if (s.type === 'timeout' || s.metadata?.useTimeout) await Sanction.updateOne({ _id: s._id }, { active: false });
            }
            return ok(message, `L'exclusion de **${target.tag}** est levée.`);
        }
        const duration = Helpers.parseDuration(args[1]);
        if (!duration || duration > MAX) return fail(message, 'Durée invalide (28 jours maximum). Exemples : `10m`, `2h`, `7d`.');
        const reason = args.slice(2).join(' ') || 'Aucune raison fournie';
        await target.member.timeout(duration, `${message.author.tag} | ${reason}`);
        const sanction = await ModerationService.createSanction({
            guildId: message.guild.id, userId: target.id, moderatorId: message.author.id, type: 'timeout', reason, duration,
        });
        await ModerationService.sendModLog(client, message.guild, sanction, target.user, message.author, message.guildSettings);
        return ok(message, `**${target.tag}** est exclu pendant **${Helpers.formatDuration(duration)}**.\n**Raison** — ${reason}`);
    },
};
