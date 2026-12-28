'use strict';

const Guild = require('../../models/Guild');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'resetbot',
    category: 'owners',
    description: 'Remet à zéro un serveur, ou tout le bot',
    usage: 'all | <ID du serveur>',
    ownerOnly: true,
    async run(client, message, args) {
        const target = args[0]?.toLowerCase();
        if (target === 'all') return client.commands.get('reset').run(client, message, ['all']);
        if (!/^\d{15,}$/.test(target || '') || !await Guild.findOne({ guildId: target })) return fail(message, 'Indique `all` ou l\'ID d\'un serveur connu.');
        await Guild.findOneAndDelete({ guildId: target });
        client.cache.invalidateGuild(target);
        return ok(message, `Réglages du serveur \`${target}\` remis à zéro.`);
    },
};
