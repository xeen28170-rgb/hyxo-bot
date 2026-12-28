'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const SavedEmbeds = require('../../services/savedEmbedService');
const EmbedHelper = require('../../utils/embedBuilder');

// Panneaux ouverts à partir d'un embed enregistré : contenu de départ, lu au premier clic.
const seeded = globalThis.__hyxoSeededEmbeds ??= new Map();

module.exports = {
    name: 'embed',
    category: 'gestion',
    description: 'Crée un embed, ou modifie un embed enregistré',
    usage: '[nom enregistré]',
    permissions: ['ManageMessages'],
    embedSessions: seeded,
    async run(client, message, args) {
        const saved = args[0] ? SavedEmbeds.get(message.guild.id, 'embed', args[0]) : null;
        if (args[0] && !saved) return message.channel.send({ embeds: [EmbedHelper.error('Aucun embed enregistré avec ce nom. Regarde `+listembed`.')] });
        const start = {
            ownerId: message.author.id, title: saved?.title || null, description: saved?.description || null,
            color: saved?.color ?? 0xFF0000, imageUrl: saved?.image?.url || null, lastUsed: Date.now(),
        };
        const embed = EmbedHelper.info('🎨 Générateur d\'Embed', [
            'Utilisez les boutons ci-dessous pour construire votre embed.',
            '',
            `**Titre:** ${start.title || 'Non défini'}`,
            `**Description:** ${start.description?.slice(0, 80) || 'Non définie'}`,
            `**Couleur:** #${start.color.toString(16).padStart(6, '0').toUpperCase()}`,
            `**Image:** ${start.imageUrl || 'Aucune'}`,
        ].join('\n'), { color: start.color });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`embed_title:${message.author.id}`).setLabel('Titre').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`embed_desc:${message.author.id}`).setLabel('Description').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`embed_color:${message.author.id}`).setLabel('Couleur').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId(`embed_image:${message.author.id}`).setLabel('Image').setStyle(ButtonStyle.Secondary),
        );
        const actions = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`embed_send:${message.author.id}`).setLabel('Envoyer').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`embed_cancel:${message.author.id}`).setLabel('Annuler').setStyle(ButtonStyle.Danger),
        );

        const panel = await message.channel.send({ embeds: [embed], components: [row, actions] });
        if (saved) {
            seeded.set(panel.id, start);
            setTimeout(() => seeded.delete(panel.id), 15 * 60_000).unref?.();
        }
    },
};
