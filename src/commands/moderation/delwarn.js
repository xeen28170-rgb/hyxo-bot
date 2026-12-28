'use strict';

const Sanction = require('../../models/Sanction');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'delwarn',
    aliases: ['unwarn'],
    category: 'moderation',
    description: 'Supprime un avertissement d\'un membre',
    usage: '<membre> <warnID>',
    permissions: ['KickMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: true });
        if (!target) return;
        const caseId = parseInt(String(args[1] || '').replace('#', ''), 10);
        const warn = (await Sanction.find({ guildId: message.guild.id, userId: target.id, type: 'warn' })).find(s => s.caseId === caseId && !s.deleted);
        if (!warn) return fail(message, 'Avertissement introuvable. `+warns @membre` affiche les numéros.');
        await Sanction.updateOne({ _id: warn._id }, { active: false, deleted: true });
        return ok(message, `Avertissement **#${caseId}** de **${target.tag}** supprimé.`);
    },
};
