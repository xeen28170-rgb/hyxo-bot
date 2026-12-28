'use strict';

const Logger = require('../../utils/logger');
const EmbedHelper = require('../../utils/embedBuilder');
const TicketService = require('../../services/ticketService');
const GiveawayService = require('../../services/giveawayService');
const BingoService = require('../../services/bingoService');
const RoleTools = require('../../services/roleToolsService');
const SavedEmbeds = require('../../services/savedEmbedService');
const WelcomeGif = require('../../services/welcomeGifService');
const FormService = require('../../services/formService');
const PermissionsHelper = require('../../utils/permissions');
const Guild = require('../../models/Guild');
const { PermissionFlagsBits } = require('discord.js');
const { buildHelpPayload, HELP_CATEGORIES, getCommandsForHelpCategory } = require('../../utils/helpEmbeds');
const { getGuildSettings, invalidateGuildSettings } = require('../../utils/guildSettings');
const TempVoicePanel = require('../../utils/tempvoicePanel');
const { isRankRole } = require('../../utils/privateVoice');
const BlacklistService = require('../../services/blacklistService');
const { helpClient } = require('../../utils/commandAccess');
const { expired, disabledRows } = require('../../utils/menuLifetime');

module.exports = {
    name: 'interactionCreate',
    once: false,
    async run(client, interaction) {
        try {
            if (await BlacklistService.isBlocked(interaction.user.id)) {
                return interaction.reply({ content: 'Acces refuse : utilisateur blackliste.', flags: 64 });
            }
            if (interaction.isButton()) {
                await handleButton(client, interaction);
            }
            if (interaction.isStringSelectMenu()) {
                await handleSelectMenu(client, interaction);
            } else if (interaction.isUserSelectMenu() && interaction.customId.startsWith('tvc_')) {
                // Menus de membres du panneau vocal (les autres UserSelect sont gérés par leurs collectors).
                await TempVoicePanel.handleSelectMenu(client, interaction);
            }
            if (interaction.isModalSubmit()) {
                await handleModal(client, interaction);
            }
        } catch (error) {
            // 10062 : clic reçu trop tard (plus de 3 s, bot ralenti ou réseau lent).
            // 40060 : déjà acquitté (requête renvoyée après un délai réseau). Aucune réponse possible.
            if (error?.code === 10062 || error?.code === 40060) {
                Logger.debug(`[Interaction] ${interaction.customId || interaction.type} ignorée : ${error.message}`);
                return;
            }
            Logger.error('Erreur interaction:', { message: error.message, stack: error.stack });
            const reply = { embeds: [EmbedHelper.error('❌ Une erreur est survenue.')], components: [] };
            try {
                if (interaction.deferred || interaction.replied) {
                    await interaction.editReply(reply).catch(() => interaction.followUp({ ...reply, flags: 64 }).catch(() => {}));
                } else {
                    await interaction.reply({ ...reply, flags: 64 }).catch(() => {});
                }
            } catch { /* interaction expirée */ }
        }
    },
};

async function handleButton(client, interaction) {
    const { customId } = interaction;

    if (customId.startsWith('confirm:')) {
        const { isActiveConfirmation } = require('../../utils/commandConfirmation');
        if (!isActiveConfirmation(customId, interaction.user.id)) {
            return interaction.reply({ content: 'Cette confirmation a expiré ou appartient à quelqu’un d’autre.', flags: 64 });
        }
        return;
    }
    if (/^(embed_|joinset_)/.test(customId) && expired(interaction.message)) {
        await interaction.reply({ content: 'Ce panneau a expiré. Relancez sa commande.', flags: 64 });
        await interaction.message.edit({ components: disabledRows(interaction.message.components || []) }).catch(() => {});
        return;
    }

    if (customId.startsWith('help_page:')) {
        const [, , category, page, mode] = customId.split(':');
        return handleHelpCategory(client, interaction, category, Number(page), mode === 'all');
    }
    if (customId.startsWith('help_mode:')) {
        return handleHelpCategory(client, interaction, 'home', 0, customId.split(':')[2] === 'all');
    }

    if (customId.startsWith('tvc_')) {
        await TempVoicePanel.handleButton(client, interaction);
        return;
    }

    if (customId === 'bingo_join') return BingoService.onButton(interaction);
    if (FormService.isOpenButton(customId)) return FormService.open(interaction);

    if (customId === 'ticket_create') {
        await TicketService.createTicket(client, interaction);
        return;
    }
    if (customId === 'ticket_close') {
        const { confirmInteraction } = require('../../utils/commandConfirmation');
        if (!await confirmInteraction(interaction, 'Fermer ce ticket et supprimer son salon')) return;
        if (await BlacklistService.isBlocked(interaction.user.id)) return;
        const member = await interaction.guild.members.fetch({ user: interaction.user.id, force: true });
        const confirmed = new Proxy(interaction, { get(target, key) {
            if (key === 'member') return member;
            if (key === 'reply') return payload => target.followUp(payload);
            const value = Reflect.get(target, key, target);
            return typeof value === 'function' ? value.bind(target) : value;
        } });
        await TicketService.closeTicket(client, confirmed);
        return;
    }
    if (customId === 'ticket_claim') {
        await TicketService.claimTicket(client, interaction);
        return;
    }
    if (customId === 'ticket_transcript') {
        await TicketService.saveTranscript(client, interaction);
        return;
    }

    if (customId.startsWith('giveaway_join_')) {
        const messageId = customId.replace('giveaway_join_', '');
        await GiveawayService.toggleParticipation(client, interaction, messageId);
        return;
    }


    if (customId.startsWith('joinset_')) {
        await handleJoinSettings(client, interaction);
        return;
    }

    if (customId.startsWith('role_')) {
        const type = customId.replace('role_', '');
        const roleName = type === 'member' ? 'Membre' : (type === 'notif' ? 'Notifications' : null);
        if (!roleName) return interaction.reply({ content: '❌ Rôle inconnu.', flags: 64 });
        const role = interaction.guild.roles.cache.find(r => r.name.toLowerCase() === roleName.toLowerCase());
        if (!role) return interaction.reply({ content: `❌ Le rôle **${roleName}** n'existe pas.`, flags: 64 });
        const settings = await getGuildSettings(client, interaction.guild.id);
        if (isRankRole(role, settings) || !PermissionsHelper.botCanManageRole(interaction.guild, role) || !PermissionsHelper.isSafeSelfAssignableRole(role)) {
            return interaction.reply({ content: '❌ Ce rôle ne peut pas être attribué automatiquement.', flags: 64 });
        }
        const member = interaction.member;
        // Acquitte d'abord : ajouter/retirer un rôle est un appel Discord qui peut dépasser les 3s.
        await interaction.deferReply({ flags: 64 });
        try {
            if (member.roles.cache.has(role.id)) {
                await member.roles.remove(role);
                await interaction.editReply({ content: `✅ Rôle **${role.name}** retiré.` });
            } else {
                await member.roles.add(role);
                await interaction.editReply({ content: `✅ Rôle **${role.name}** ajouté.` });
            }
        } catch {
            await interaction.editReply({ content: '❌ Impossible de gérer ce rôle.' });
        }
        return;
    }

    if (customId.startsWith('embed_')) {
        await handleEmbedBuilder(client, interaction);
        return;
    }

    Logger.debug(`Bouton non géré: ${customId}`);
}

const { embedSessions: seeded } = require('../../commands/gestion/embed');
const embedSessions = globalThis.__hyxoEmbedSessions && globalThis.__hyxoEmbedSessions.__data
    ? globalThis.__hyxoEmbedSessions.__data
    : (globalThis.__hyxoEmbedSessions = { __data: new Map() }).__data;

// Purge des sessions d'embed builder abandonnées (l'utilisateur ne clique jamais
// sur Envoyer/Annuler) pour éviter une fuite mémoire lente sur les gros serveurs.
const EMBED_SESSION_TTL = 15 * 60 * 1000;
if (!globalThis.__hyxoEmbedCleanupStarted) {
    globalThis.__hyxoEmbedCleanupStarted = true;
    setInterval(() => {
        const now = Date.now();
        for (const [id, session] of embedSessions) {
            if (now - (session.lastUsed || 0) > EMBED_SESSION_TTL) embedSessions.delete(id);
        }
    }, 5 * 60 * 1000).unref();
}

// Construit la row des boutons de l'embed builder (une seule définition, pas de doublon)
function buildEmbedBuilderRow(ownerId) {
    const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
    return [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`embed_title:${ownerId}`).setLabel('Titre').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`embed_desc:${ownerId}`).setLabel('Description').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`embed_color:${ownerId}`).setLabel('Couleur').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`embed_image:${ownerId}`).setLabel('Image').setStyle(ButtonStyle.Secondary),
    ), new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`embed_send:${ownerId}`).setLabel('Envoyer').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`embed_cancel:${ownerId}`).setLabel('Annuler').setStyle(ButtonStyle.Danger),
    )];
}

async function handleEmbedBuilder(client, interaction) {
    const { customId, message } = interaction;
    const [actionId, encodedOwnerId] = customId.split(':');
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
        return interaction.reply({ content: '❌ Permission `Gérer les messages` requise.', flags: 64 });
    }
    if (encodedOwnerId && interaction.user.id !== encodedOwnerId) {
        return interaction.reply({ content: '❌ Ce générateur ne vous appartient pas.', flags: 64 });
    }

    const msgId = message.id;

    if (!embedSessions.has(msgId)) {
        embedSessions.set(msgId, seeded.get(msgId) || {
            ownerId: encodedOwnerId || interaction.user.id,
            title: null,
            description: null,
            color: 0xFF0000,
            imageUrl: null,
            lastUsed: Date.now(),
        });
    }
    const session = embedSessions.get(msgId);
    session.lastUsed = Date.now();
    if (session.ownerId !== interaction.user.id) {
        return interaction.reply({ content: '❌ Ce générateur ne vous appartient pas.', flags: 64 });
    }

    if (actionId === 'embed_cancel') {
        embedSessions.delete(msgId);
        await interaction.update({ embeds: [EmbedHelper.info('❌ Annulé', 'Le générateur d\'embed a été annulé.')], components: [] });
        return;
    }

    if (actionId === 'embed_send') {
        if (!session.title && !session.description) {
            return interaction.reply({ content: '❌ Vous devez définir au moins un titre ou une description.', flags: 64 });
        }
        const { EmbedBuilder } = require('discord.js');
        const final = new EmbedBuilder().setColor(session.color || 0xFF0000);
        if (session.title) final.setTitle(session.title);
        if (session.description) final.setDescription(session.description);
        if (session.imageUrl) final.setImage(session.imageUrl);

        SavedEmbeds.remember({ guild: interaction.guild, author: interaction.user }, 'embed', final);
        await message.channel.send({ embeds: [final], raw: true });
        embedSessions.delete(msgId);
        await interaction.update({ embeds: [EmbedHelper.success('✅ Embed envoyé ! `+saveembed <nom>` pour le garder.')], components: [] });
        return;
    }

    const fieldMap = {
        embed_title: { label: 'Titre', field: 'title' },
        embed_desc:  { label: 'Description', field: 'description' },
        embed_color: { label: 'Couleur (hex, ex: #FF0000)', field: 'color' },
        embed_image: { label: 'URL de l\'image', field: 'imageUrl' },
    };

    const fieldInfo = fieldMap[actionId];
    if (!fieldInfo) return;

    await interaction.deferUpdate().catch(() => {});

    const filter = m => m.author.id === interaction.user.id;
    const collector = interaction.channel.createMessageCollector({ filter, max: 1, time: 30_000 });

    await interaction.followUp({ content: `✏️ **${fieldInfo.label}** — Envoie ta valeur dans ce salon (30 secondes) :` }).catch(() => {});

    collector.on('collect', async (msg) => {
        const val = msg.content.trim();
        await msg.delete().catch(() => {});

        if (fieldInfo.field === 'color') {
            const hex = val.replace('#', '');
            const parsed = parseInt(hex, 16);
            if (isNaN(parsed)) {
                await interaction.followUp({ content: '❌ Couleur invalide. Format attendu: `#FF0000`' }).catch(() => {});
            } else {
                session.color = parsed;
            }
        } else {
            session[fieldInfo.field] = val;
        }

        const previewLines = [
            `**Titre:** ${session.title || 'Non défini'}`,
            `**Description:** ${session.description ? session.description.slice(0, 80) + (session.description.length > 80 ? '...' : '') : 'Non définie'}`,
            `**Couleur:** #${(session.color || 0xFF0000).toString(16).padStart(6, '0').toUpperCase()}`,
            `**Image:** ${session.imageUrl || 'Aucune'}`,
        ];

        await message.edit({
            embeds: [EmbedHelper.info('🎨 Générateur d\'Embed', previewLines.join('\n'), { color: session.color || 0xFF0000 })],
            components: buildEmbedBuilderRow(session.ownerId),
        }).catch(() => {});
    });

    collector.on('end', (collected) => {
        if (collected.size === 0) {
            interaction.followUp({ content: '⏰ Temps écoulé.' }).catch(() => {});
        }
    });
}

async function handleSelectMenu(client, interaction) {
    const { customId, values } = interaction;

    if (customId.startsWith('tvc_') && customId.endsWith('_select')) {
        await TempVoicePanel.handleSelectMenu(client, interaction);
        return;
    }

    if (customId === 'rolemenu') return RoleTools.onMenu(client, interaction);

    if (customId.startsWith('help_category_select:')) {
        const authorId = customId.split(':')[1];
        if (interaction.user.id !== authorId) {
            return interaction.reply({ content: '❌ Ce menu d\'aide ne vous est pas destiné.', flags: 64 });
        }
        await handleHelpCategory(client, interaction, values[0], 0, customId.split(':')[2] === 'all');
        return;
    }

    if (customId === 'help_category_select' || customId === 'help_select') {
        const prefix = interaction.guild
            ? (await getGuildSettings(client, interaction.guild.id, { create: false }))?.prefix || client.prefix
            : client.prefix;
        return interaction.reply({ content: `❌ Ce menu d'aide est expiré. Tapez \`${prefix}help\` à nouveau.`, flags: 64 });
    }
}

async function handleJoinSettings(client, interaction) {
    const guild = interaction.guild;
    const [actionId, ownerId] = interaction.customId.split(':');
    const sub = actionId.replace('joinset_', '');
    if (!guild) return interaction.reply({ content: '❌ Cette action doit être utilisée sur un serveur.', flags: 64 });
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
        return interaction.reply({ content: '❌ Permission `Gérer le serveur` requise.', flags: 64 });
    }
    if (ownerId && interaction.user.id !== ownerId) {
        return interaction.reply({ content: '❌ Ce panneau ne vous appartient pas.', flags: 64 });
    }

    if (sub === 'toggle') {
        const settings = await getGuildSettings(client, guild.id);
        const enabled = !settings.welcome?.enabled;
        await Guild.updateOne({ guildId: guild.id }, { 'welcome.enabled': enabled });
        invalidateGuildSettings(client, guild.id);
        await interaction.reply({ content: enabled ? '✅ Messages de bienvenue activés.' : '✅ Messages de bienvenue désactivés.', flags: 64 });
        return;
    }

    if (sub === 'channel') {
        await interaction.reply({ content: '📌 Mentionnez le salon de bienvenue (ex: `#bienvenue`) :' });
        const filter = m => m.author.id === interaction.user.id && m.mentions.channels.size > 0;
        try {
            const collected = await interaction.channel.awaitMessages({ filter, max: 1, time: 30_000, errors: ['time'] });
            const channel = collected.first().mentions.channels.first();
            await Guild.updateOne({ guildId: guild.id }, { 'welcome.channel': channel.id, 'welcome.enabled': true });
            invalidateGuildSettings(client, guild.id);
            collected.first().delete().catch(() => {});
            await interaction.followUp({ content: `✅ Le salon de bienvenue a été défini sur <#${channel.id}>.` });
        } catch {
            await interaction.followUp({ content: '⏰ Temps écoulé. Réessayez.' });
        }
        return;
    }

    if (sub === 'message') {
        await interaction.reply({ content: '✏️ Tapez le message de bienvenue.\nVariables : `{user}`, `{server}`, `{memberCount}`\n\nExemple : `Bienvenue {user} sur {server} ! Tu es le membre n°{memberCount}`' });
        const filter = m => m.author.id === interaction.user.id;
        try {
            const collected = await interaction.channel.awaitMessages({ filter, max: 1, time: 60_000, errors: ['time'] });
            const msg = collected.first().content;
            await Guild.updateOne({ guildId: guild.id }, { 'welcome.message': msg });
            invalidateGuildSettings(client, guild.id);
            collected.first().delete().catch(() => {});
            await interaction.followUp({ content: '✅ Le message de bienvenue a été mis à jour.' });
        } catch {
            await interaction.followUp({ content: '⏰ Temps écoulé. Réessayez.' });
        }
        return;
    }

    if (sub === 'gif') {
        const settings = await getGuildSettings(client, guild.id);
        if (WelcomeGif.isOn(guild.id, settings)) {
            await WelcomeGif.toggle(client, guild.id, false);
            return interaction.reply({ content: '✅ GIF enlevé du message de bienvenue. Pour le remettre : `+welcomegif on`.', flags: 64 });
        }
        await interaction.reply({ content: `🎞️ Envoie le GIF ici (fichier, lien Tenor ou Giphy).${WelcomeGif.has(guild.id, settings) ? ' Écris `on` pour remettre l\'ancien.' : ''} Écris \`annuler\` pour ne rien changer.` });
        const collected = await interaction.channel.awaitMessages({ filter: m => m.author.id === interaction.user.id, max: 1, time: 60_000 });
        const answer = collected.first();
        if (!answer) return interaction.followUp({ content: '⏰ Temps écoulé. Réessayez.' });
        const text = answer.content.trim();
        let problem = null;
        if (text.toLowerCase() === 'annuler') problem = 'Annulé, rien n\'a changé.';
        else if (text.toLowerCase() === 'on' && WelcomeGif.has(guild.id, settings)) await WelcomeGif.toggle(client, guild.id, true);
        else problem = await WelcomeGif.saveFrom(client, guild.id, answer, text);
        answer.delete().catch(() => {});
        await interaction.followUp({ content: problem ? `❌ ${problem}` : '✅ GIF ajouté au message de bienvenue. `+welcomegif test` pour le voir.' });
        return;
    }

    if (sub === 'role') {
        await interaction.reply({ content: '🎭 Mentionnez le rôle à donner automatiquement aux nouveaux membres (ex: `@Membre`) ou tapez `off` pour désactiver :' });
        const filter = m => m.author.id === interaction.user.id;
        try {
            const collected = await interaction.channel.awaitMessages({ filter, max: 1, time: 30_000, errors: ['time'] });
            const content = collected.first().content;
            collected.first().delete().catch(() => {});

            if (content.toLowerCase() === 'off') {
                await Guild.updateOne({ guildId: guild.id }, { 'welcome.autorole': null });
                invalidateGuildSettings(client, guild.id);
                await interaction.followUp({ content: '✅ Le rôle automatique a été désactivé.' });
            } else {
                const role = collected.first().mentions.roles.first() || guild.roles.cache.get(content);
                if (!role) {
                    await interaction.followUp({ content: '❌ Rôle introuvable. Réessayez.' });
                    return;
                }
                await Guild.updateOne({ guildId: guild.id }, { 'welcome.autorole': role.id });
                invalidateGuildSettings(client, guild.id);
                await interaction.followUp({ content: `✅ Le rôle automatique a été défini sur **${role.name}**.` });
            }
        } catch {
            await interaction.followUp({ content: '⏰ Temps écoulé. Réessayez.' });
        }
    }
}

async function handleModal(client, interaction) {
    const { customId } = interaction;
    if (customId.startsWith('tvc_') && customId.endsWith('_modal')) {
        await TempVoicePanel.handleModal(client, interaction);
        return;
    }
    if (customId.startsWith('form_modal:')) return FormService.submit(interaction);
    if (customId === 'ticket_modal') {
        await TicketService.handleTicketModal(client, interaction);
        return;
    }
    if (customId === 'prison_modal_dm' || customId === 'prison_modal_release') {
        const { handlePrisonModal } = require('../../commands/moderation/prison');
        await handlePrisonModal(client, interaction);
        return;
    }
}

async function handleHelpCategory(client, interaction, category, page = 0, all = false) {
    const menuOwnerId = interaction.customId.split(':')[1];
    if (interaction.user.id !== menuOwnerId) {
        return interaction.reply({ embeds: [EmbedHelper.info('Un menu pour chacun', 'Ce menu appartient à quelqu’un d’autre. Ouvrez le vôtre avec la commande help.')], flags: 64 });
    }
    if (expired(interaction.message)) {
        await interaction.reply({ content: 'Ce menu a expiré. Relancez la commande help.', flags: 64 });
        await interaction.message.edit({ components: disabledRows(interaction.message.components || []) }).catch(() => {});
        return;
    }
    if (category !== 'home' && !Object.hasOwn(HELP_CATEGORIES, category)) {
        return interaction.reply({ content: '❌ Catégorie inconnue.', flags: 64 }).catch(() => {});
    }

    const commands = getCommandsForHelpCategory(client, category);
    if (category !== 'home' && !commands.size) {
        return interaction.reply({ content: '❌ Catégorie vide.', flags: 64 }).catch(() => {});
    }

    await interaction.deferUpdate();
    const settings = interaction.guild
        ? await getGuildSettings(client, interaction.guild.id, { create: false })
        : null;
    const prefix = settings?.prefix || client.prefix;
    const member = interaction.guild ? await interaction.guild.members.fetch(interaction.user.id) : null;
    const filtered = await helpClient(client, member, settings, interaction.channelId, all);
    await interaction.editReply(buildHelpPayload(filtered, prefix, menuOwnerId, category, page, all));
}
