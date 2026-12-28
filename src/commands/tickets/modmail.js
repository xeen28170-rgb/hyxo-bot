'use strict';

const Guild = require('../../models/Guild');
const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');
const { getGuildSettings } = require('../../utils/guildSettings');

module.exports = {
    name: 'modmail',
    category: 'tickets',
    description: 'Configure le salon de réception des modmails',
    usage: '<on | off | set #salon | category <catégorie>>',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'set' || sub === 'on') {
            const channel = Helpers.resolveChannel(message.guild, args[1]) || message.channel;
            await Guild.updateOne({ guildId: message.guild.id }, { 'config.modmailChannel': channel.id });
            client.cache.invalidateGuild(message.guild.id);
            return message.channel.send({ embeds: [EmbedHelper.success(`Modmail activé : un membre qui écrit en privé au bot ouvre un salon pour le staff, annoncé dans <#${channel.id}>.`)] });
        }

        if (sub === 'category') {
            const cat = Helpers.resolveCategory(message.guild, args.slice(1).join(' '));
            if (!cat) return message.channel.send({ embeds: [EmbedHelper.error('Catégorie introuvable.')] });
            await Guild.updateOne({ guildId: message.guild.id }, { 'config.modmailCategory': cat.id });
            client.cache.invalidateGuild(message.guild.id);
            return message.channel.send({ embeds: [EmbedHelper.success(`Catégorie modmail définie sur **${cat.name}**.`)] });
        }

        if (sub === 'off') {
            await Guild.updateOne({ guildId: message.guild.id }, { 'config.modmailChannel': null });
            client.cache.invalidateGuild(message.guild.id);
            return message.channel.send({ embeds: [EmbedHelper.success('Le système de modmail a été désactivé.')] });
        }

        const settings = message.guildSettings || await getGuildSettings(client, message.guild.id);
        const channelId = settings.config?.modmailChannel;
        const categoryId = settings.config?.modmailCategory;

        const prefix = message.guildSettings?.prefix || client.prefix;
        const embed = EmbedHelper.info('📩 Configuration Modmail', [
            `**Salon:** ${channelId ? `<#${channelId}>` : 'Non configuré'}`,
            `**Catégorie tickets:** ${categoryId ? `<#${categoryId}>` : 'Non configurée'}`,
            '',
            '**Usage:**',
            `\`${prefix}modmail set [#salon]\` — Définir le salon de réception`,
            `\`${prefix}modmail category <catégorie>\` — Catégorie des tickets modmail`,
            `\`${prefix}modmail off\` — Désactiver`,
        ].join('\n'), { color: 0xFF0000 });

        message.channel.send({ embeds: [embed] });
    },
};
