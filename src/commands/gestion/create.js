'use strict';

const { ChannelType } = require('discord.js');
const PermissionsHelper = require('../../utils/permissions');
const EmbedHelper = require('../../utils/embedBuilder');

const TYPES = {
    texte: ChannelType.GuildText, text: ChannelType.GuildText, vocal: ChannelType.GuildVoice, voice: ChannelType.GuildVoice,
    categorie: ChannelType.GuildCategory, catégorie: ChannelType.GuildCategory, category: ChannelType.GuildCategory,
    annonce: ChannelType.GuildAnnouncement, forum: ChannelType.GuildForum,
};

module.exports = {
    name: 'create',
    category: 'gestion',
    description: 'Crée un salon, une catégorie ou un emoji',
    usage: '<nom> [texte/vocal/categorie/annonce/forum] | <emoji/lien> <nom>',
    permissions: ['ManageChannels'],
    async run(client, message, args) {
        const isEmoji = message.attachments.size > 0 || /^(<a?:\w+:\d+>|https?:\/\/\S+)$/.test(args[0] || '');
        if (!isEmoji) {
            const type = TYPES[args.length > 1 ? args.at(-1).toLowerCase() : ''];
            const channelName = (type === undefined ? args : args.slice(0, -1)).join(' ').slice(0, 100);
            if (!channelName) return message.channel.send({ embeds: [EmbedHelper.error('Exemple : `+create discussion`, `+create Salon jeux vocal` ou `+create Jeux categorie`.')] });
            const parent = type === ChannelType.GuildCategory ? null : message.channel.parentId;
            try {
                const channel = await message.guild.channels.create({ name: channelName, type: type ?? ChannelType.GuildText, parent, reason: `Par ${message.author.tag}` });
                return message.channel.send({ embeds: [EmbedHelper.success(`<#${channel.id}> créé.`)] });
            } catch {
                return message.channel.send({ embeds: [EmbedHelper.error('Impossible de créer ce salon : permission manquante, ou type indisponible sur ce serveur.')] });
            }
        }
        if (!message.member.permissions.has('ManageGuildExpressions') && !PermissionsHelper.isBotOwner(client, message.author.id)) {
            return message.channel.send({ embeds: [EmbedHelper.error('Il te faut la permission de gérer les emojis.')] });
        }
        let url = args[0];
        let name = args[1];

        if (message.attachments.first()) {
            url = message.attachments.first().url;
            name = args[0];
        }

        const prefix = message.guildSettings?.prefix || client.prefix;
        if (!url || !name) return message.channel.send({ embeds: [EmbedHelper.error(`Usage: \`${prefix}create <lien/émoji> <nom>\``)] });

        if (url.startsWith('<') && url.endsWith('>')) {
            const id = url.match(/\d{15,}/g);
            if (id) {
                const animated = url.startsWith('<a:');
                url = `https://cdn.discordapp.com/emojis/${id[0]}.${animated ? 'gif' : 'png'}`;
            }
        }

        try {
            const emoji = await message.guild.emojis.create({ attachment: url, name });
            await message.channel.send({ embeds: [EmbedHelper.success(`L'émoji ${emoji} a été créé avec succès.`)] });
        } catch {
            await message.channel.send({ embeds: [EmbedHelper.error('Impossible de créer l\'émoji. Vérifiez le lien et le format.')] });
        }
    },
};

