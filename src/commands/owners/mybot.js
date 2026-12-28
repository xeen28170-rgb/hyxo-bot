'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { getGuildSettings } = require('../../utils/guildSettings');
const { usedName, fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'mybot',
    aliases: ['panelbot'],
    category: 'owners',
    description: 'Affiche l\'état du bot et tes serveurs avec lui',
    usage: '',
    async run(client, message, args) {
        const own = message.author.id;
        const other = usedName(client, message) === 'panelbot' && args[0] ? Helpers.resolveUserId(args[0]) : null;
        if (usedName(client, message) === 'panelbot' && !PermissionsHelper.isBotOwner(client, own)) return fail(message, 'Réservé aux propriétaires du bot.');
        const id = other || own;
        const guilds = [];
        for (const guild of client.guilds.cache.values()) {
            const settings = await getGuildSettings(client, guild.id, { create: false });
            const rank = guild.ownerId === id ? 'propriétaire' : settings?.config?.buyers?.includes(id) ? 'buyer' : settings?.owners?.includes(id) ? 'owner' : null;
            if (rank) guilds.push(`**${guild.name}** · ${rank}`);
        }
        return info(message, client.user.username, `**En ligne depuis** · ${Helpers.discordTimestamp(new Date(client.readyTimestamp || Date.now()), 'R')}\n**Latence** · ${client.ws.ping} ms\n**Commandes** · ${client.commands.size}\n\n**Serveurs de <@${id}>**\n${guilds.slice(0, 25).join('\n') || 'Aucun'}`);
    },
};
