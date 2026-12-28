'use strict';

const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'reactclear',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime toutes les réactions d\'un message',
    usage: '<ID du message>',
    permissions: ['ManageMessages'],
    botPermissions: ['ManageMessages'],
    async run(_client, message, args) {
        const id = args[0]?.split('/').pop() || message.reference?.messageId;
        const target = id && await message.channel.messages.fetch(id).catch(() => null);
        if (!target) return fail(message, 'Message introuvable dans ce salon.');
        await target.reactions.removeAll();
        return ok(message, 'Réactions supprimées.');
    },
};
