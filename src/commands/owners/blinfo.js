'use strict';

const Helpers = require('../../utils/helpers');
const Blacklist = require('../../models/Blacklist');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'blinfo',
    aliases: ['blacklistinfo'],
    category: 'owners',
    description: 'Affiche les infos de blacklist d\'un membre',
    usage: '<@membre|ID|pseudo>',
    ownerOnly: true,
    async run(client, message, args) {
        const user = args.length ? await Helpers.resolveUser(client, args.join(' '), message.guild) : null;
        const id = user?.id || Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Membre introuvable.');
        const entry = await Blacklist.findOne({ userId: id });
        if (!entry) return info(message, 'Blacklist', `<@${id}> n'est pas blacklisté.`);
        return info(message, 'Blacklist', `**Membre** · <@${id}> (\`${id}\`)\n**Raison** · ${entry.reason}\n**Par** · ${entry.moderatorId ? `<@${entry.moderatorId}>` : 'inconnu'}\n**Date** · ${entry.createdAt ? Helpers.discordTimestamp(new Date(entry.createdAt), 'F') : 'inconnue'}`);
    },
};
