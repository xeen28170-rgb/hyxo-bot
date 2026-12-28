'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'id',
    category: 'utility',
    description: 'Affiche l\'ID d\'un membre, d\'un salon, d\'un rôle ou d\'un emoji',
    usage: '[membre | salon | rôle | emoji]',
    async run(_client, message, args) {
        const text = args.join(' ').trim();
        if (!text) return info(message, 'Identifiants', `**Toi** · \`${message.author.id}\`\n**Salon** · \`${message.channel.id}\`\n**Serveur** · \`${message.guild.id}\``);
        const emoji = /^<a?:(\w+):(\d+)>$/.exec(text);
        if (emoji) return info(message, 'Identifiant', `**:${emoji[1]}:** · \`${emoji[2]}\``);
        const found = Helpers.resolveRole(message.guild, text) || Helpers.resolveChannel(message.guild, text) || await Helpers.resolveMember(message.guild, text);
        return found ? info(message, 'Identifiant', `${found} · \`${found.id}\``) : fail(message, 'Élément introuvable.');
    },
};
