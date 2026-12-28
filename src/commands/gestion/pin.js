'use strict';

const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'pin',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Épingle un message (par ID, ou en y répondant)',
    usage: '<ID du message>',
    permissions: ['ManageMessages'],
    async run(_client, message, args) {
        const id = args[0]?.split('/').pop() || message.reference?.messageId;
        const target = id && await message.channel.messages.fetch(id).catch(() => null);
        if (!target) return fail(message, 'Message introuvable dans ce salon. Donne son ID, ou réponds-lui.');
        if (target.pinned) return fail(message, 'Ce message est déjà épinglé.');
        await target.pin(`Par ${message.author.tag}`);
        return ok(message, 'Message épinglé.');
    },
};
