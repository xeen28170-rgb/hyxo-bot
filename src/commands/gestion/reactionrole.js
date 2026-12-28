'use strict';

const Helpers = require('../../utils/helpers');
const RoleTools = require('../../services/roleToolsService');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'reactionrole',
    aliases: ['reactrole', 'rr'],
    category: 'gestion',
    helpCategory: 'server',
    description: 'Donne un rôle quand on réagit à un message',
    usage: 'add <ID message> <emoji> <@rôle> | remove <ID message> [emoji] | list',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles', 'AddReactions'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const links = message.guildSettings?.config?.reactionRoles || [];
        if (!sub || sub === 'list') return sendList(message, 'Rôles par réaction', links.map(l => `${/^\d+$/.test(l.emoji) ? `<:e:${l.emoji}>` : l.emoji} → <@&${l.roleId}> · [message](https://discord.com/channels/${message.guild.id}/${l.channelId}/${l.messageId})`), { empty: 'Aucun rôle par réaction. Exemple : `+reactionrole add <ID du message> 🎮 @Joueur`.', raw: true });
        const messageId = args[1]?.split('/').pop();
        const emoji = /\d{15,}/.exec(args[2] || '')?.[0] || args[2];
        if (sub === 'remove' || sub === 'del') {
            const next = links.filter(l => l.messageId !== messageId || (emoji && l.emoji !== emoji));
            if (next.length === links.length) return fail(message, 'Aucun rôle par réaction ne correspond.');
            await setConfig(client, message.guild.id, { 'config.reactionRoles': next });
            return ok(message, `**${links.length - next.length}** rôle(s) par réaction retiré(s).`);
        }
        if (sub !== 'add') return fail(message, 'Utilise `add`, `remove` ou `list`.');
        const role = Helpers.resolveRole(message.guild, args.slice(3).join(' '));
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        if (!RoleTools.givable(role, message.guildSettings)) return fail(message, 'Ce rôle est protégé ou a des permissions sensibles : il ne peut pas être donné librement.');
        if (links.length >= 100) return fail(message, 'Limite de 100 rôles par réaction atteinte.');
        const target = await message.channel.messages.fetch(messageId).catch(() => null);
        if (!target) return fail(message, 'Message introuvable. Lance la commande dans le salon du message.');
        if (!await target.react(args[2]).then(() => true).catch(() => false)) return fail(message, 'Je ne peux pas utiliser cet emoji.');
        await setConfig(client, message.guild.id, { 'config.reactionRoles': [...links.filter(l => l.messageId !== target.id || l.emoji !== emoji), { channelId: message.channel.id, messageId: target.id, emoji, roleId: role.id }] });
        return ok(message, `Réagir à ce message donnera <@&${role.id}>. Retirer la réaction l'enlève.`);
    },
};
