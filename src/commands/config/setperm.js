'use strict';

const Guild = require('../../models/Guild');
const { LEVEL_KEYS, LEVEL_LABELS, levelAllows } = require('../../utils/commandPermissions');
const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'setperm',
    aliases: ['set perm'],
    category: 'config',
    description: 'Donne l\'accès à un niveau de permission ou à une commande à un rôle ou un membre',
    usage: '<1-9|gs|gp|ga|commande> <rôle/membre>',
    permissions: ['Administrator'],
    async run(client, message, args) {
        const perm = args[0]?.toLowerCase();
        const target = args.slice(1).join(' ');

        if (!perm || !target) return message.channel.send({ embeds: [EmbedHelper.error('Usage: `-set perm <permission/commande> <rôle/membre>`')] });

        const role = Helpers.resolveRole(message.guild, target);
        const member = !role ? await Helpers.resolveMember(message.guild, target) : null;

        if (!role && !member) return message.channel.send({ embeds: [EmbedHelper.error('Rôle ou membre introuvable.')] });

        // Paliers : chaque niveau contient les commandes des niveaux d'avant.
        if (LEVEL_KEYS.includes(perm)) {
            if (!role) return message.channel.send({ embeds: [EmbedHelper.error('Un palier se donne à un rôle.')] });
            const count = client.commands.filter(command => levelAllows(perm, command)).size;
            await Guild.updateOne({ guildId: message.guild.id }, { $addToSet: { [`config.permLevels.${perm}`]: role.id } });
            client.cache.invalidateGuild(message.guild.id);
            return message.channel.send({ embeds: [EmbedHelper.success(`<@&${role.id}> est lié au palier **${LEVEL_LABELS[perm] || perm}** : ${count} commande(s). Détail : \`+roleperms @${role.name}\`.`)], allowedMentions: { parse: [] } });
        }

        const targetName = role ? role.name : member.user.tag;
        const targetId = role ? role.id : member.id;
        const targetType = role ? 'rôle' : 'membre';
        const permissionKey = perm.toLowerCase();

        await Guild.updateOne(
            { guildId: message.guild.id },
            { $addToSet: { [`permissions.${permissionKey}`]: targetId } },
            { upsert: true }
        );
        client.cache.invalidateGuild(message.guild.id);

        message.channel.send({ embeds: [EmbedHelper.success(`La permission **${perm}** a été accordée au ${targetType} **${targetName}**.`)] });
    },
};
