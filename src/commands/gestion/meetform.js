'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'meetform',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Panneau de présentation pour faire connaissance',
    usage: 'create [salon] | list | delete',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const config = message.guildSettings?.config?.meetform;
        if (sub === 'delete') {
            await setConfig(client, message.guild.id, { 'config.meetform': null });
            return ok(message, 'Formulaire de rencontre désactivé. Tu peux supprimer son message.');
        }
        if (sub !== 'create') return info(message, 'Formulaire de rencontre', config ? `Présentations envoyées dans <#${config.channelId}>.` : 'Désactivé. `+meetform create #salon` pour l\'activer.');
        const channel = args[1] ? Helpers.resolveChannel(message.guild, args.slice(1).join(' ')) : message.channel;
        if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
        await setConfig(client, message.guild.id, { 'config.meetform': { channelId: channel.id } });
        return message.channel.send({
            embeds: [EmbedHelper.info('Fais connaissance', `Clique sur le bouton pour te présenter. Ta réponse sera publiée dans <#${channel.id}>.\nNe donne pas ton nom, ton adresse ni ton école.`)],
            components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('meetform_open').setLabel('Me présenter').setStyle(ButtonStyle.Primary))],
        });
    },
};
