'use strict';

const Guild = require('../../models/Guild');
const EmbedHelper = require('../../utils/embedBuilder');
const Permissions = require('../../utils/permissions');
const { isRankRole } = require('../../utils/privateVoice');
const { getGuildSettings } = require('../../utils/guildSettings');
const RoleTools = require('../../services/roleToolsService');
const SupportRole = require('../../services/supportRoleService');

module.exports = {
    name: 'soutien',
    category: 'config',
    description: 'Donne automatiquement un rôle aux membres ayant un message dans leurs statuts',
    usage: '<@rôle> <message> | off | tag <@rôle/off>',
    permissions: ['Administrator'],
    async run(client, message, args) {
        const settings = await getGuildSettings(client, message.guild.id);

        // Rôle donné à ceux qui affichent le tag de ce serveur à côté de leur pseudo.
        if (args[0]?.toLowerCase() === 'tag') {
            const off = args[1]?.toLowerCase() === 'off';
            const tagRole = message.mentions.roles.first() || message.guild.roles.cache.get(args[1] || '');
            if (!off && !tagRole) return message.channel.send({ embeds: [EmbedHelper.info('Rôle tag', settings.config?.tagRole ? `<@&${settings.config.tagRole}>` : 'Aucun. Exemple : `+soutien tag @rôle`.')] });
            if (!off && !RoleTools.givable(tagRole, settings)) return message.channel.send({ embeds: [EmbedHelper.error('Ce rôle ne peut pas être donné automatiquement.')] });
            await Guild.updateOne({ guildId: message.guild.id }, { 'config.tagRole': off ? null : tagRole.id });
            client.cache.invalidateGuild(message.guild.id);
            if (off) return message.channel.send({ embeds: [EmbedHelper.success('Rôle tag désactivé.')] });
            const fresh = await getGuildSettings(client, message.guild.id);
            let given = 0;
            for (const member of message.guild.members.cache.values()) if (await RoleTools.syncTag(member, fresh)) given++;
            return message.channel.send({ embeds: [EmbedHelper.success(`<@&${tagRole.id}> sera donné à ceux qui affichent le tag du serveur. Donné à ${given} membre(s).`)], allowedMentions: { parse: [] } });
        }
        const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0] || '');
        const statusText = args.slice(1).join(' ');

        if (args[0]?.toLowerCase() === 'off') {
            await SupportRole.cleanup(message.guild, settings.config?.soutien);
            await Guild.updateOne({ guildId: message.guild.id }, { 'config.soutien': null });
            client.cache.invalidateGuild(message.guild.id);
            return message.channel.send({ embeds: [EmbedHelper.success('Rôle de soutien désactivé.')] });
        }

        if (!role || !statusText) {
            return message.channel.send({ embeds: [EmbedHelper.error(`Usage: \`${this.usage}\``)] });
        }

        if (isRankRole(role, settings) || !Permissions.isSafeSelfAssignableRole(role) || !Permissions.botCanManageRole(message.guild, role)) {
            return message.channel.send({ embeds: [EmbedHelper.error('Ce role ne peut pas etre attribue automatiquement.')] });
        }
        await SupportRole.cleanup(message.guild, settings.config?.soutien);
        await Guild.updateOne({ guildId: message.guild.id }, {
            'config.soutien': {
                roleId: role.id,
                statusText,
            },
        });
        client.cache.invalidateGuild(message.guild.id);

        for (const presence of message.guild.presences.cache.values()) await SupportRole.onPresence(client, presence);

        message.channel.send({ embeds: [EmbedHelper.success(`Rôle **${role.name}** attribué aux membres ayant "${statusText}" dans leur statut.`)] });
    },
};
