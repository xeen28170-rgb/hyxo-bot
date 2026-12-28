'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'clearsnipe',
    category: 'gestion',
    description: 'Efface les messages gardés pour +snipe',
    usage: '[salon]',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args.join(' ')) : message.channel;
        if (!channel) return fail(message, 'Salon introuvable.');
        for (const kind of ['snipe', 'snipeedit', 'snipeghost']) client.cache.delete(`${kind}_${channel.id}`);
        return ok(message, `Mémoire de <#${channel.id}> effacée.`);
    },
};
