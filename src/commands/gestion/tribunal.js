'use strict';

const { ChannelType, OverwriteType, PermissionFlagsBits } = require('discord.js');
const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const { keyStore } = require('../../models/KeyStore');
const { modTarget } = require('../../utils/modTarget');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

const trials = keyStore('tribunals.json');

module.exports = {
    name: 'tribunal',
    category: 'gestion',
    description: 'Ouvre un salon privé pour juger un membre',
    usage: '<membre> <raison> | verdict <coupable/innocent> | close | settings <rôle> [catégorie]',
    permissions: ['ModerateMembers'],
    botPermissions: ['ManageChannels'],
    cooldown: 5,
    async run(client, message, args) {
        const config = message.guildSettings?.config?.tribunal || {};
        const sub = args[0]?.toLowerCase();
        if (sub === 'settings' || sub === 'create') {
            if (!message.member.permissions.has('ManageGuild')) return fail(message, 'Il faut la permission Gérer le serveur.');
            const role = args.slice(1).map(a => Helpers.resolveRole(message.guild, a)).find(Boolean);
            const category = args.slice(1).map(a => Helpers.resolveCategory(message.guild, a)).find(Boolean);
            if (!role) return info(message, 'Tribunal', `**Juges** · ${config.roleId ? `<@&${config.roleId}>` : 'non défini'}\n**Catégorie** · ${config.categoryId ? `<#${config.categoryId}>` : 'aucune'}`, { footer: '+tribunal settings <@rôle juge> [ID catégorie]' });
            await setConfig(client, message.guild.id, { 'config.tribunal': { roleId: role.id, categoryId: category?.id || null } });
            return ok(message, `Juges : <@&${role.id}>.${category ? ` Catégorie : <#${category.id}>.` : ''}`);
        }
        const trial = trials.get(message.channel.id);
        if (sub === 'close') {
            if (!trial) return fail(message, 'Ce salon n\'est pas un tribunal.');
            trials.delete(message.channel.id);
            return message.channel.delete(`Tribunal fermé par ${message.author.tag}`);
        }
        if (sub === 'verdict') {
            const verdict = args[1]?.toLowerCase();
            if (!trial) return fail(message, 'Ce salon n\'est pas un tribunal.');
            if (!['coupable', 'innocent'].includes(verdict)) return fail(message, 'Verdict : `coupable` ou `innocent`.');
            return info(message, 'Verdict', `<@${trial.userId}> est déclaré **${verdict}**.${args[2] ? `\n${args.slice(2).join(' ').slice(0, 1000)}` : ''}`, { footer: 'Applique la sanction avec les commandes de modération, puis +tribunal close' });
        }
        const target = await modTarget(client, message, args);
        if (!target) return;
        if (!target.member) return fail(message, 'Ce membre n\'est pas sur le serveur.');
        if (!config.roleId) return fail(message, 'Configure d\'abord les juges : `+tribunal settings @rôle`.');
        const reason = args.slice(1).join(' ').trim() || 'Aucune raison fournie';
        const see = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory];
        const channel = await message.guild.channels.create({
            name: `tribunal-${target.member.user.username}`.slice(0, 90), type: ChannelType.GuildText,
            parent: message.guild.channels.cache.has(config.categoryId) ? config.categoryId : null,
            permissionOverwrites: [
                { id: message.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                ...[target.id, message.author.id, client.user.id].map(id => ({ id, type: OverwriteType.Member, allow: see })),
                { id: config.roleId, type: OverwriteType.Role, allow: see },
            ],
            reason: `Tribunal ouvert par ${message.author.tag}`,
        });
        trials.set(channel.id, { userId: target.id, by: message.author.id });
        await channel.send({ content: `<@${target.id}> <@&${config.roleId}>`, embeds: [EmbedHelper.info('Tribunal', `**Accusé** · <@${target.id}>\n**Demandé par** · <@${message.author.id}>\n**Motif** · ${reason.slice(0, 1500)}`, { footer: '+tribunal verdict <coupable/innocent> · +tribunal close' })], allowedMentions: { users: [target.id], roles: [config.roleId] } });
        return ok(message, `Tribunal ouvert : <#${channel.id}>.`);
    },
};
