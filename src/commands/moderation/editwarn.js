'use strict';

const Sanction = require('../../models/Sanction');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'editwarn',
    category: 'moderation',
    description: 'Modifie la raison d\'un avertissement',
    usage: '<membre> <warnID> <raison>',
    permissions: ['KickMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: true });
        if (!target) return;
        const caseId = parseInt(String(args[1] || '').replace('#', ''), 10);
        const warn = (await Sanction.find({ guildId: message.guild.id, userId: target.id, type: 'warn' })).find(s => s.caseId === caseId && !s.deleted);
        if (!warn) return fail(message, 'Avertissement introuvable. `+warns @membre` affiche les numéros.');
        const reason = args.slice(2).join(' ').trim();
        if (!reason) return fail(message, 'Écris la nouvelle raison.');
        await Sanction.updateOne({ _id: warn._id }, { reason: reason.slice(0, 500) });
        return ok(message, `Avertissement **#${caseId}** modifié.\n**Raison** — ${reason.slice(0, 500)}`);
    },
};
