'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'delete',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Supprime un salon',
    usage: '<#salon>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels'],
    async run(_client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args.join(' ')) : null;
        if (!channel) return fail(message, 'Indique le salon à supprimer.');
        if (!channel.permissionsFor(message.member)?.has(['ViewChannel', 'ManageChannels'])) return fail(message, 'Tu ne peux pas gérer ce salon.');
        if (!channel.deletable) return fail(message, 'Je ne peux pas supprimer ce salon.');
        const { name, id } = channel;
        await channel.delete(`Par ${message.author.tag}`);
        return id === message.channel.id ? null : ok(message, `Salon **${name}** supprimé.`);
    },
};
