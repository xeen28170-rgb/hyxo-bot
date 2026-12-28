'use strict';

const { MessageFlags } = require('discord.js');
const { ok, fail } = require('../../utils/commandKit');

const ACTION_ROW = 1;
const without = nodes => nodes.filter(n => n.type !== ACTION_ROW).map(n => (n.components ? { ...n, components: without(n.components) } : n));

module.exports = {
    name: 'rowclear',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Retire les boutons et menus d\'un message du bot',
    usage: '<ID du message>',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const id = args[0]?.split('/').pop() || message.reference?.messageId;
        const target = id && await message.channel.messages.fetch(id).catch(() => null);
        if (!target) return fail(message, 'Message introuvable dans ce salon.');
        if (target.author.id !== client.user.id) return fail(message, 'Je ne peux modifier que mes propres messages.');
        const tree = without(target.components.map(c => c.toJSON()));
        const isV2 = target.flags.has(MessageFlags.IsComponentsV2);
        if (isV2 && !tree.length) return fail(message, 'Ce message ne contient que des boutons : supprime-le plutôt.');
        await target.edit({ components: tree, ...(isV2 ? { flags: MessageFlags.IsComponentsV2 } : {}), raw: true });
        return ok(message, 'Boutons et menus retirés.');
    },
};
