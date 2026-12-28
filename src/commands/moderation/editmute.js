'use strict';

const Sanction = require('../../models/Sanction');
const Helpers = require('../../utils/helpers');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');

const MUTES = new Set(['mute', 'tempmute', 'timeout']);

module.exports = {
    name: 'editmute',
    category: 'moderation',
    description: 'Modifie la durée du mute en cours d\'un membre',
    usage: '<membre> <durée>',
    permissions: ['ManageRoles'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args);
        if (!target) return;
        const duration = Helpers.parseDuration(args[1]);
        if (!duration) return fail(message, 'Durée invalide. Exemples : `10m`, `2h`, `7d`.');
        const mute = (await Sanction.find({ guildId: message.guild.id, userId: target.id, active: true })).filter(s => MUTES.has(s.type)).at(-1);
        if (!mute) return fail(message, 'Aucun mute en cours pour ce membre.');
        if (mute.metadata?.useTimeout || mute.type === 'timeout') {
            if (duration > 28 * 86_400_000) return fail(message, 'Un timeout Discord dure 28 jours maximum.');
            if (!target.member) return fail(message, 'Ce membre n\'est plus sur le serveur.');
            await target.member.timeout(duration, `Durée modifiée par ${message.author.tag}`);
        }
        await Sanction.updateOne({ _id: mute._id }, { duration, expiresAt: new Date(Date.now() + duration), type: mute.type === 'mute' ? 'tempmute' : mute.type });
        return ok(message, `Le mute de **${target.tag}** se termine dans **${Helpers.formatDuration(duration)}**.`);
    },
};
