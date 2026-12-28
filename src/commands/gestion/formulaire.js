'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const EmbedHelper = require('../../utils/embedBuilder');
const { getGuildSettings } = require('../../utils/guildSettings');
const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'formulaire',
    category: 'gestion',
    description: 'Crée un formulaire auquel les membres peuvent répondre en appuyant sur un bouton',
    usage: '[create] | list | salon <salon>',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const settings = message.guildSettings || await getGuildSettings(client, message.guild.id);
        if (args[0]?.toLowerCase() === 'salon') {
            const target = args[1] ? Helpers.resolveChannel(message.guild, args.slice(1).join(' ')) : message.channel;
            if (!target?.isTextBased?.()) return fail(message, 'Salon introuvable.');
            await setConfig(client, message.guild.id, { 'config.formulaireLogChannel': target.id });
            return ok(message, `Les réponses au formulaire iront dans <#${target.id}>.`);
        }
        if (args[0]?.toLowerCase() === 'list') {
            const id = settings.config?.formulaireLogChannel;
            return info(message, 'Formulaires', `**Formulaire** · ${id ? `réponses dans <#${id}>` : 'aucun salon de réponses'}\n**Présentation (+meetform)** · ${settings.config?.meetform?.channelId ? `réponses dans <#${settings.config.meetform.channelId}>` : 'non configurée'}`);
        }
        if (args[0]?.toLowerCase() === 'create') args = args.slice(1);
        const logChannelId = settings.config?.formulaireLogChannel;
        const logChannel = logChannelId ? message.guild.channels.cache.get(logChannelId) : null;

        if (args[0]) {
            const targetMsg = await message.channel.messages.fetch(args[0]).catch(() => null);
            if (!targetMsg) return message.channel.send({ embeds: [EmbedHelper.error('Message introuvable avec cet ID.')] });
        }

        const prefix = message.guildSettings?.prefix || client.prefix;
        const embed = EmbedHelper.info('📋 Formulaire', [
            'Cliquez sur le bouton ci-dessous pour remplir le formulaire.',
            logChannel ? `\nLes réponses seront envoyées dans <#${logChannel.id}>.` : `\n⚠️ Aucun salon de log configuré (\`${prefix}formulaire salon #salon\` pour configurer).`,
        ].join(''), { color: 0xFF0000 });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('formulaire_open')
                .setLabel('Remplir le formulaire')
                .setStyle(ButtonStyle.Primary),
        );

        await message.channel.send({ embeds: [embed], components: [row] });
    },
};
