'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'blbot',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Interdit un bot sur le serveur (expulsé s\'il revient)',
    usage: '<ID du bot> | list',
    serverOwnerOnly: true,
    botPermissions: ['KickMembers'],
    async run(client, message, args) {
        const list = message.guildSettings?.config?.blockedBots || [];
        if (!args[0] || args[0].toLowerCase() === 'list') return sendList(message, 'Bots interdits', list.map(id => `<@${id}> (\`${id}\`)`), { empty: 'Aucun bot interdit.' });
        const id = Helpers.resolveUserId(args[0]);
        const user = id && await client.users.fetch(id).catch(() => null);
        if (!user?.bot || id === client.user.id) return fail(message, 'Indique l\'ID d\'un autre bot.');
        await setConfig(client, message.guild.id, { 'config.blockedBots': [...new Set([...list, id])], 'config.allowedBots': (message.guildSettings?.config?.allowedBots || []).filter(x => x !== id) });
        const present = await message.guild.members.fetch(id).catch(() => null);
        const kicked = present ? await present.kick(`Bot blacklisté par ${message.author.tag}`).then(() => true).catch(() => false) : false;
        return ok(message, `**${user.username}** est interdit ici.${present ? (kicked ? ' Je l\'ai expulsé.' : ' Je n\'ai pas pu l\'expulser : son rôle est au-dessus du mien.') : ''}`);
    },
};
