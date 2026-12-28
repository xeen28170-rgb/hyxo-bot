'use strict';

const Helpers = require('../../utils/helpers');
const PermissionsHelper = require('../../utils/permissions');
const { usedName, ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'buyer',
    aliases: ['unbuyer'],
    category: 'owners',
    description: 'Gère les buyers du serveur : ils ont les droits d\'un owner',
    usage: '<add/remove> <@membre> | list',
    async run(client, message, args) {
        const list = message.guildSettings?.config?.buyers || [];
        if (message.guild.ownerId !== message.author.id && !PermissionsHelper.isBotOwner(client, message.author.id)) return fail(message, 'Seuls le propriétaire du serveur et ceux du bot peuvent gérer les buyers.');
        const remove = usedName(client, message) === 'unbuyer' || ['remove', 'del'].includes(args[0]?.toLowerCase());
        const target = args.find(a => Helpers.resolveUserId(a));
        if (!target) return sendList(message, 'Buyers du serveur', list.map(id => `<@${id}>`), { empty: 'Aucun buyer.' });
        const user = await client.users.fetch(Helpers.resolveUserId(target)).catch(() => null);
        if (!user || user.bot) return fail(message, 'Membre introuvable.');
        await setConfig(client, message.guild.id, { 'config.buyers': [...list.filter(id => id !== user.id), ...(remove ? [] : [user.id])] });
        return ok(message, remove ? `<@${user.id}> n'est plus buyer.` : `<@${user.id}> est maintenant buyer : il a les droits d'un owner sur ce serveur.`);
    },
};
