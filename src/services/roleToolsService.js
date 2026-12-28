'use strict';

/** Rôles protégés, rôles limités, rôles par réaction, menu de rôles, rôle « tag du serveur ». */

const { AuditLogEvent, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const PermissionsHelper = require('../utils/permissions');
const EmbedHelper = require('../utils/embedBuilder');
const LogDispatcher = require('../utils/logDispatcher');
const Logger = require('../utils/logger');
const { isRankRole } = require('../utils/privateVoice');
const { getGuildSettings } = require('../utils/guildSettings');
const { withKey } = require('../utils/keyedQueue');

const emojiKey = emoji => emoji?.id || emoji?.name;

/** Un rôle donné librement ne doit jamais apporter de pouvoir ni de rang. */
const givable = (role, settings) => Boolean(role) && !isRankRole(role, settings)
    && !settings?.config?.protectedRoles?.includes(role.id)
    && PermissionsHelper.isSafeSelfAssignableRole(role) && PermissionsHelper.botCanManageRole(role.guild, role);

const RoleTools = {
    emojiKey,
    givable,

    async onAudit(client, guild, entry, settings) {
        const config = settings?.config;
        if (entry.action !== AuditLogEvent.MemberRoleUpdate || !config?.antiaddrole || !config.protectedRoles?.length) return;
        if (!entry.executorId || entry.executorId === client.user.id) return;
        const added = (entry.changes || []).filter(c => c.key === '$add').flatMap(c => c.new || []).map(r => r.id).filter(id => config.protectedRoles.includes(id));
        if (!added.length) return;
        const AntiraidService = require('./antiraidService');
        if (await AntiraidService.getTrustReason(client, guild, settings, entry.executorId)) return;
        const member = await guild.members.fetch(entry.targetId).catch(() => null);
        if (!member) return;
        const removed = await member.roles.remove(added, 'Rôle protégé : ajout non autorisé').then(() => true).catch(() => false);
        await LogDispatcher.security(guild, EmbedHelper.info('Rôle protégé', [
            `<@${entry.executorId}> a donné ${added.map(id => `<@&${id}>`).join(', ')} à <@${member.id}>.`,
            removed ? 'Le rôle a été retiré.' : '**Je n\'ai pas pu retirer le rôle** : place mon rôle plus haut.',
        ].join('\n')));
    },

    /** Retire le rôle qui vient d'être ajouté si sa limite de membres est dépassée. */
    async onRolesAdded(member, addedIds, settings) {
        const limits = settings?.config?.roleLimits;
        if (!limits) return;
        for (const id of addedIds) {
            const limit = limits[id];
            const role = limit && member.guild.roles.cache.get(id);
            if (!role) continue;
            await withKey(`limit:${id}`, async () => {
                if (member.guild.members.cache.size < member.guild.memberCount) await member.guild.members.fetch().catch(() => {});
                if (role.members.size > limit && member.roles.cache.has(id)) await member.roles.remove(id, `Rôle limité à ${limit} membre(s)`).catch(() => {});
            });
        }
    },

    async onReaction(client, reaction, user, added) {
        const guildId = reaction.message.guildId;
        if (!guildId || user.id === client.user.id) return;
        const settings = await getGuildSettings(client, guildId, { create: false });
        const link = settings?.config?.reactionRoles?.find(r => r.messageId === reaction.message.id && r.emoji === emojiKey(reaction.emoji));
        if (!link) return;
        const guild = client.guilds.cache.get(guildId);
        const member = await guild?.members.fetch(user.id).catch(() => null);
        const role = guild?.roles.cache.get(link.roleId);
        if (!member || member.user.bot || !givable(role, settings)) return;
        await (added ? member.roles.add(role, 'Rôle par réaction') : member.roles.remove(role, 'Rôle par réaction'))
            .catch(error => Logger.warn(`[Rôle par réaction] ${error.message}`));
    },

    menu(guild, settings) {
        const roles = (settings?.config?.roleMenu || []).map(id => guild.roles.cache.get(id)).filter(role => givable(role, settings)).slice(0, 25);
        if (!roles.length) return null;
        return {
            embeds: [EmbedHelper.info('Menu des rôles', `Choisis un ou plusieurs rôles. Choisir un rôle que tu as déjà te le retire.\n\n${roles.map(r => `<@&${r.id}>`).join('\n')}`)],
            components: [new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('rolemenu').setPlaceholder('Choisir des rôles')
                .setMinValues(1).setMaxValues(roles.length).addOptions(roles.map(r => ({ label: r.name.slice(0, 100), value: r.id }))))],
            allowedMentions: { parse: [] },
        };
    },

    async onMenu(client, interaction) {
        await interaction.deferReply({ flags: 64 });
        const settings = await getGuildSettings(client, interaction.guild.id);
        const member = await interaction.guild.members.fetch(interaction.user.id);
        const added = [], removed = [];
        for (const id of interaction.values) {
            const role = interaction.guild.roles.cache.get(id);
            if (!settings.config?.roleMenu?.includes(id) || !givable(role, settings)) continue;
            const had = member.roles.cache.has(id);
            const done = await (had ? member.roles.remove(role) : member.roles.add(role)).then(() => true).catch(() => false);
            if (done) (had ? removed : added).push(`<@&${id}>`);
        }
        const text = [added.length && `Ajouté : ${added.join(', ')}`, removed.length && `Retiré : ${removed.join(', ')}`].filter(Boolean).join('\n');
        await interaction.editReply({ embeds: [text ? EmbedHelper.success(text) : EmbedHelper.error('Aucun rôle modifié.')] });
    },

    /** Rôle donné aux membres qui affichent le tag de CE serveur sur leur profil. */
    async syncTag(member, settings) {
        const role = member.guild.roles.cache.get(settings?.config?.tagRole);
        if (!role || member.user.bot || !givable(role, settings)) return false;
        const primary = member.user.primaryGuild;
        const wears = Boolean(primary?.identityEnabled && primary.identityGuildId === member.guild.id);
        if (wears === member.roles.cache.has(role.id)) return false;
        return (wears ? member.roles.add(role, 'Tag du serveur affiché') : member.roles.remove(role, 'Tag du serveur retiré')).then(() => wears).catch(() => false);
    },
    async onUserUpdate(client, before, after) {
        const tag = user => `${user.primaryGuild?.identityEnabled}:${user.primaryGuild?.identityGuildId}`;
        if (tag(before) === tag(after)) return;
        for (const guild of client.guilds.cache.values()) {
            const settings = await getGuildSettings(client, guild.id, { create: false });
            const member = settings?.config?.tagRole && guild.members.cache.get(after.id);
            if (member) await this.syncTag(member, settings);
        }
    },
};

module.exports = RoleTools;
