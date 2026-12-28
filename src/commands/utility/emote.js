'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'emote',
    category: 'utility',
    description: 'Affiche les informations d\'une émoticône',
    usage: '<emoji>',
    async run(_client, message, args) {
        const match = /^<(a?):(\w+):(\d+)>$/.exec(args[0] || '');
        const own = message.guild.emojis.cache.find(e => e.id === (match?.[3] || args[0]) || e.name === String(args[0]).replace(/:/g, ''));
        if (!match && !own) return fail(message, 'Envoie un emoji personnalisé, ou le nom d\'un emoji du serveur.');
        const id = own?.id || match[3], animated = own ? own.animated : Boolean(match[1]);
        const url = `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}?size=256`;
        return info(message, `:${own?.name || match[2]}:`, [
            `**ID** · \`${id}\``, `**Animé** · ${animated ? 'oui' : 'non'}`, `**Origine** · ${own ? 'ce serveur' : 'un autre serveur'}`,
            own ? `**Créé** · ${Helpers.discordTimestamp(own.createdAt, 'R')}` : null, `[Ouvrir l'image](${url})`,
        ].filter(Boolean).join('\n'), { image: url });
    },
};
