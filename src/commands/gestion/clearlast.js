'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'clearlast',
    category: 'gestion',
    description: 'Supprime le dernier message d\'un salon',
    usage: '[salon]',
    permissions: ['ManageMessages'],
    botPermissions: ['ManageMessages'],
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args.join(' ')) : message.channel;
        if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
        if (!channel.permissionsFor(message.member)?.has(['ViewChannel', 'ManageMessages'])) return fail(message, 'Tu ne peux pas gérer les messages de ce salon.');
        const last = (await channel.messages.fetch({ limit: 5 })).find(m => m.id !== message.id && !m.pinned);
        if (!last) return fail(message, 'Aucun message à supprimer.');
        await last.delete();
        return ok(message, `Dernier message de <#${channel.id}> supprimé.`);
    },
};
