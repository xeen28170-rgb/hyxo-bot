'use strict';

const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const EmbedHelper = require('../utils/embedBuilder');
const { getGuildSettings } = require('../utils/guildSettings');

const FORMS = {
    formulaire: {
        title: 'Formulaire', channel: config => config?.formulaireLogChannel,
        fields: [['sujet', 'Sujet', TextInputStyle.Short, 100], ['reponse', 'Ta réponse', TextInputStyle.Paragraph, 1500]],
    },
    meetform: {
        title: 'Présentation', channel: config => config?.meetform?.channelId,
        fields: [['pseudo', 'Ton pseudo', TextInputStyle.Short, 50], ['passions', 'Ce que tu aimes', TextInputStyle.Paragraph, 500], ['recherche', 'Ce que tu cherches ici', TextInputStyle.Paragraph, 500]],
    },
};

const reply = (interaction, embed) => interaction.reply({ embeds: [embed], flags: 64 });

module.exports = {
    isOpenButton: id => id === 'formulaire_open' || id === 'meetform_open',

    async open(interaction) {
        const kind = interaction.customId.replace('_open', '');
        const form = FORMS[kind];
        const settings = await getGuildSettings(interaction.client, interaction.guild.id);
        if (!interaction.guild.channels.cache.has(form.channel(settings.config))) return reply(interaction, EmbedHelper.error('Ce formulaire n\'a pas de salon de réception.'));
        const modal = new ModalBuilder().setCustomId(`form_modal:${kind}`).setTitle(form.title).addComponents(form.fields.map(([id, label, style, max]) =>
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max))));
        return interaction.showModal(modal);
    },

    async submit(interaction) {
        const form = FORMS[interaction.customId.split(':')[1]];
        if (!form) return;
        const settings = await getGuildSettings(interaction.client, interaction.guild.id);
        const channel = interaction.guild.channels.cache.get(form.channel(settings.config));
        if (!channel) return reply(interaction, EmbedHelper.error('Ce formulaire n\'a plus de salon de réception.'));
        const text = form.fields.map(([id, label]) => `**${label}**\n${interaction.fields.getTextInputValue(id)}`).join('\n\n');
        await channel.send({ embeds: [EmbedHelper.info(`${form.title} · ${interaction.user.username}`, `<@${interaction.user.id}>\n\n${text}`)], allowedMentions: { parse: [] } });
        return reply(interaction, EmbedHelper.success('Ta réponse a été envoyée.'));
    },
};
