'use strict';

const { version } = require('discord.js');
const Helpers = require('../../utils/helpers');
const { info } = require('../../utils/commandKit');


module.exports = {
    name: 'botinfo',
    category: 'utility',
    description: 'Affiche les informations du bot',
    usage: '',
    async run(client, message) {
        return info(message, client.user.username, [
            `**Version** · ${client.version}`,
            `**Commandes** · ${client.commands.size}`,
            `**Serveurs** · ${client.guilds.cache.size}`,
            `**Latence** · ${client.ws.ping < 0 ? 'en cours de mesure' : `${client.ws.ping} ms`}`,
            `**Mémoire** · ${Math.round(process.memoryUsage().rss / 1024 / 1024)} Mo`,
            `**En ligne depuis** · ${Helpers.formatDuration(process.uptime() * 1000)}`,
            `**Technologies** · Node.js ${process.version}, discord.js ${version}`,
        ].join('\n'), { thumbnail: client.user.displayAvatarURL({ size: 256 }) });
    },
};
