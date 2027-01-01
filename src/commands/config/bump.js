'use strict';

const Helpers = require('../../utils/helpers');
const Bump = require('../../services/bumpService');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'bump',
    aliases: ['autobump', 'bumpreminder'],
    category: 'config',
    description: 'Rappel automatique pour bump le serveur sur Disboard toutes les 2 h',
    usage: '<on/off> [#salon] [@rôle]',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const config = message.guildSettings?.config?.bump || {};
        const action = args[0]?.toLowerCase();

        if (action === 'off') {
            await setConfig(client, message.guild.id, { 'config.bump': { ...config, enabled: false, nextAt: null } });
            return ok(message, 'Rappel de bump **désactivé**.');
        }

        if (action === 'on') {
            let channel = null, role = null;
            for (const arg of args.slice(1)) {
                const foundChannel = Helpers.resolveChannel(message.guild, arg);
                const foundRole = foundChannel ? null : Helpers.resolveRole(message.guild, arg);
                if (!foundChannel && !foundRole) return fail(message, `Salon ou rôle introuvable : \`${arg.replace(/`/g, '').slice(0, 100)}\`.`);
                channel = foundChannel || channel;
                role = foundRole || role;
            }
            channel ||= message.channel;
            if (role?.id === message.guild.id) return fail(message, 'Choisis un rôle précis, pas @everyone.');
            if (!channel.isTextBased?.() || !channel.permissionsFor(message.guild.members.me)?.has(['ViewChannel', 'SendMessages'])) {
                return fail(message, 'Je ne peux pas écrire dans ce salon.');
            }
            await setConfig(client, message.guild.id, {
                'config.bump': { ...config, enabled: true, channelId: channel.id, roleId: role?.id || null },
            });
            return ok(message, [
                `Rappel de bump **activé** dans <#${channel.id}>${role ? `, avec mention de <@&${role.id}>` : ''}.`,
                `Lance ${Bump.BUMP_COMMAND} une première fois : je préviens ensuite 2 h après chaque bump.`,
            ].join('\n'));
        }

        if (action) return fail(message, 'Usage : `+bump <on/off> [#salon] [@rôle]`');
        if (!config.enabled) return info(message, 'Rappel de bump', 'Désactivé. Active-le avec `+bump on [#salon] [@rôle]`.');
        return info(message, 'Rappel de bump', [
            `**Salon** · <#${config.channelId}>`,
            `**Rôle** · ${config.roleId ? `<@&${config.roleId}>` : 'aucun'}`,
            `**Prochain rappel** · ${config.nextAt ? `<t:${Math.floor(config.nextAt / 1000)}:R>` : 'après le prochain bump'}`,
        ].join('\n'));
    },
};
