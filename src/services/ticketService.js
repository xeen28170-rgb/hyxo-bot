'use strict';

const {
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    EmbedBuilder, PermissionFlagsBits, ChannelType, SnowflakeUtil,
} = require('discord.js');
const Ticket = require('../models/Ticket');
const LogDispatcher = require('../utils/logDispatcher');
const { getGuildSettings } = require('../utils/guildSettings');
const { getEmoji } = require('../config/emojis');

// Chargement PARESSEUX de discord-html-transcripts.
// La v3 tire un bundle de web-components navigateur (@derockdev/discord-components-core)
// qui référence `window` et casse/bloque au chargement dans un environnement Node
// sans DOM. Le charger au niveau module bloquait donc tout le démarrage du bot
// (interactionCreate -> ticketService -> require). On ne le résout qu'à la première
// génération de transcription, une seule fois. En cas d'échec, la fonctionnalité se
// désactive proprement (les appelants gèrent déjà `createTranscript` absent).
let _transcriptResolved = false;
let _createTranscript = null;
function loadTranscriptFn() {
    if (!_transcriptResolved) {
        _transcriptResolved = true;
        try {
            _createTranscript = require('discord-html-transcripts').createTranscript;
        } catch (err) {
            const Logger = require('../utils/logger');
            Logger.warn(`[Tickets] Module de transcription indisponible, transcriptions désactivées: ${err.message}`);
            _createTranscript = null;
        }
    }
    return _createTranscript;
}

function sanitizeMessagePayload(payload) {
    if (typeof payload === 'string') return payload;
    const clean = { ...payload };
    delete clean.ephemeral;
    delete clean.flags;
    return clean;
}

function isTicketStaff(settings, member) {
    if (!member) return false;
    return (settings?.tickets?.supportRole || []).some(roleId => member.roles.cache.has(roleId))
        || member.permissions.has(PermissionFlagsBits.ManageChannels);
}

const ticketCreateLocks = new Map();

const TicketService = {
    /**
     * Envoyer le panneau de création de ticket
     */
    async sendPanel(channel, settings) {
        const embed = new EmbedBuilder()
            .setColor(parseInt((settings.tickets?.embed?.color || '#5865F2').replace('#', ''), 16))
            .setTitle(settings.tickets?.embed?.title || `${getEmoji('TICKET')} Support Tickets`)
            .setDescription(settings.tickets?.embed?.description || 'Cliquez sur le bouton ci-dessous pour ouvrir un ticket de support.')
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_create')
                .setLabel('Créer un ticket')
                .setEmoji(getEmoji('MAIL'))
                .setStyle(ButtonStyle.Primary)
        );

        return channel.send({ embeds: [embed], components: [row] });
    },

    /**
     * Créer un nouveau ticket
     */
    async createTicket(client, interaction) {
        const { guild, user } = interaction;
        await interaction.deferReply({ flags: 64 });

        const lockKey = `${guild.id}:${user.id}`;
        if (ticketCreateLocks.has(lockKey)) {
            return interaction.editReply({ content: `${getEmoji('ERROR')} Une création de ticket est déjà en cours…` });
        }
        ticketCreateLocks.set(lockKey, Date.now());
        try {
            const settings = await getGuildSettings(client, guild.id, { create: false });
            if (!settings?.tickets?.enabled) {
                return interaction.editReply({ content: `${getEmoji('ERROR')} Le système de tickets est désactivé.` });
            }

            const activeStatus = { $ne: 'closed' };
            const existingTicket = await Ticket.findOne({ guildId: guild.id, userId: user.id, status: activeStatus });
            if (existingTicket) {
                return interaction.editReply({
                    content: `${getEmoji('ERROR')} Vous avez déjà un ticket ouvert: <#${existingTicket.channelId}>`,
                });
            }

            const openCount = await Ticket.countDocuments({ guildId: guild.id, userId: user.id, status: activeStatus });
            if (openCount >= (settings.tickets.maxTickets || 1)) {
                return interaction.editReply({ content: `${getEmoji('ERROR')} Limite de tickets atteinte (${settings.tickets.maxTickets}).` });
            }

            const { channel } = await this.openFor(client, guild, user, settings);

            return interaction.editReply({ content: `${getEmoji('SUCCESS')} Votre ticket a été créé: ${channel}` });
        } finally {
            ticketCreateLocks.delete(lockKey);
        }
    },

    /** Crée le salon et l'enregistrement d'un ticket (bouton, convocation ou réouverture). */
    async openFor(client, guild, user, settings, { convoc = null, reopen = null } = {}) {
        const ticketId = reopen?.ticketId || await Ticket.getNextId(guild.id);

        const permissionOverwrites = [
            { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            {
                id: user.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
            },
            {
                id: client.user.id,
                // ReadMessageHistory : indispensable pour générer la transcription.
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels,
                    PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles],
            },
        ];

        for (const roleId of (settings.tickets.supportRole || [])) {
            permissionOverwrites.push({
                id: roleId,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
            });
        }

        const channel = await guild.channels.create({
            name: `ticket-${ticketId}-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, ''),
            type: ChannelType.GuildText,
            parent: settings.tickets.category || null,
            permissionOverwrites,
            topic: `Ticket de ${user.tag} | ID: ${ticketId}`,
        });

        const ticket = await Ticket.create({
            guildId: guild.id,
            channelId: channel.id,
            userId: user.id,
            ticketId,
            participants: [user.id],
            status: 'open',
            ...(convoc ? { convoc } : {}),
        });
        if (reopen) await Ticket.deleteOne({ _id: reopen._id });

        const embed = new EmbedBuilder()
            .setColor(0x4F95F5)
            .setAuthor({ name: `Ticket #${ticketId} · ouvert par ${user.username}` })
            .setTitle(`${getEmoji('TICKET')} ${convoc ? 'Convocation' : reopen ? 'Ticket rouvert' : 'Ton ticket est ouvert'}`)
            .setDescription(convoc
                ? `${user}, tu es convoqué par <@${convoc.by}>.\n**Raison** · ${convoc.reason}`
                : reopen ? `${user}, ton ticket a été rouvert.` : `Décris ton problème ici, ${user}. Un membre du staff va te répondre.`);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('ticket_claim').setLabel('Prendre en charge').setEmoji(getEmoji('TICKET_CLAIM')).setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('ticket_close').setLabel('Fermer').setEmoji(getEmoji('TICKET_CLOSE')).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Transcription').setEmoji(getEmoji('TICKET_TRANSCRIPT')).setStyle(ButtonStyle.Secondary)
        );

        await channel.send({ content: `${user} ${(settings.tickets.supportRole || []).map(r => `<@&${r}>`).join(' ')}`, embeds: [embed], components: [row] });

        const logEmbed = new EmbedBuilder()
            .setColor(0x57F287)
            .setTitle(`${getEmoji('TICKET')} Nouveau Ticket`)
            .addFields(
                { name: '👤 Créateur', value: `${user} (\`${user.id}\`)`, inline: true },
                { name: '🆔 ID Ticket', value: `#${ticketId}`, inline: true },
                { name: '📂 Salon', value: `${channel}`, inline: true }
            )
            .setTimestamp();
        await LogDispatcher.tickets(guild, logEmbed);
        return { channel, ticket };
    },

    /**
     * Fermer un ticket
     */
    async closeTicket(client, interaction) {
        const ticket = await Ticket.findOne({ channelId: interaction.channelId, status: { $ne: 'closed' } });
        if (!ticket) return interaction.reply({ content: `${getEmoji('ERROR')} Ce salon n'est pas un ticket ouvert.`, flags: 64 });

        const settings = await getGuildSettings(client, interaction.guild.id, { create: false });
        const isStaff = isTicketStaff(settings, interaction.member);

        if (!isStaff && ticket.userId !== interaction.user.id) {
            return interaction.reply({ content: `${getEmoji('ERROR')} Vous n'avez pas la permission de fermer ce ticket.`, flags: 64 });
        }

        // Marqué fermé tout de suite : un double clic ne doit pas générer deux transcriptions.
        await Ticket.updateOne({ _id: ticket._id }, {
            status: 'closed',
            closedBy: interaction.user.id,
            closedAt: new Date(),
            closeReason: interaction.reason || null,
        });
        await interaction.reply({ content: `${getEmoji('TICKET_CLOSE')} Fermeture du ticket dans 5 secondes...${interaction.reason ? ` Raison : ${interaction.reason.slice(0, 500)}` : ''}` });

        const createTranscript = loadTranscriptFn();
        if (settings?.tickets?.transcripts && createTranscript) {
            try {
                const transcript = await createTranscript(interaction.channel, { limit: -1, returnBuffer: false });
                const logEmbed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle(`${getEmoji('TICKET_TRANSCRIPT')} Ticket #${ticket.ticketId} fermé`)
                    .addFields(
                        { name: '👤 Créateur', value: `<@${ticket.userId}>`, inline: true },
                        { name: '🔒 Fermé par', value: `${interaction.user}`, inline: true },
                        ...(interaction.reason ? [{ name: 'Raison', value: interaction.reason.slice(0, 1000) }] : []),
                    )
                    .setTimestamp();
                await LogDispatcher.tickets(interaction.guild, logEmbed, [transcript]);
            } catch { /* ignore */ }
        }

        setTimeout(() => interaction.channel.delete('Ticket fermé').catch(() => {}), 5000);
    },

    /**
     * Fermer un ticket depuis une commande message
     */
    async closeTicketFromMessage(client, message, reason = '') {
        return this.closeTicket(client, {
            guild: message.guild,
            channel: message.channel,
            channelId: message.channelId,
            user: message.author,
            member: message.member,
            reason,
            reply: payload => message.channel.send(sanitizeMessagePayload(payload)),
        });
    },

    /**
     * Prendre en charge un ticket
     */
    async claimTicket(client, interaction) {
        const ticket = await Ticket.findOne({ channelId: interaction.channelId, status: { $ne: 'closed' } });
        if (!ticket) return interaction.reply({ content: `${getEmoji('ERROR')} Ce salon n'est pas un ticket.`, flags: 64 });

        const settings = await getGuildSettings(client, interaction.guild.id, { create: false });
        if (!isTicketStaff(settings, interaction.member)) {
            return interaction.reply({ content: `${getEmoji('ERROR')} Seul le staff peut prendre en charge ce ticket.`, flags: 64 });
        }

        if (ticket.claimedBy) {
            return interaction.reply({ content: `${getEmoji('ERROR')} Ce ticket est déjà pris en charge par <@${ticket.claimedBy}>.`, flags: 64 });
        }

        await Ticket.updateOne({ _id: ticket._id }, { claimedBy: interaction.user.id, status: 'claimed' });
        await interaction.reply({ content: `${getEmoji('TICKET_CLAIM')} **${interaction.user.tag}** a pris en charge ce ticket.` });

        const logEmbed = new EmbedBuilder()
            .setColor(0xFEE75C)
            .setTitle(`${getEmoji('TICKET_CLAIM')} Ticket #${ticket.ticketId} pris en charge`)
            .addFields(
                { name: '👤 Créateur', value: `<@${ticket.userId}>`, inline: true },
                { name: '👨‍💼 Staff', value: `${interaction.user}`, inline: true },
                { name: '📂 Salon', value: `<#${ticket.channelId}>`, inline: true }
            )
            .setTimestamp();
        await LogDispatcher.tickets(interaction.guild, logEmbed);
    },

    /**
     * Sauvegarder la transcription
     */
    async saveTranscript(client, interaction) {
        const createTranscript = loadTranscriptFn();
        if (!createTranscript) {
            return interaction.reply({ content: `${getEmoji('ERROR')} Module de transcription non disponible.`, flags: 64 });
        }

        await interaction.deferReply({ flags: 64 });

        try {
            const transcript = await createTranscript(interaction.channel, { limit: -1 });
            await interaction.editReply({ content: `${getEmoji('TICKET_TRANSCRIPT')} Transcription générée:`, files: [transcript] });
        } catch {
            await interaction.editReply({ content: `${getEmoji('ERROR')} Impossible de générer la transcription.` });
        }
    },

    /** Ferme un ticket sans commande tapée dans son salon (+closeall, fermeture automatique). */
    async closeSilently(client, ticket, member, reason) {
        const channel = member.guild.channels.cache.get(ticket.channelId);
        if (!channel) {
            await Ticket.updateOne({ _id: ticket._id }, { status: 'closed', closedBy: member.id, closedAt: new Date(), closeReason: 'Salon supprimé' });
            return;
        }
        await this.closeTicket(client, {
            guild: member.guild, channel, channelId: channel.id, user: member.user, member, reason,
            reply: payload => channel.send(sanitizeMessagePayload(payload)).catch(() => {}),
        });
    },

    /** Appelé toutes les 5 minutes : ferme les tickets sans message depuis la durée choisie (+autoclose). */
    async processAutoClose(client) {
        for (const guild of client.guilds.cache.values()) {
            const settings = await getGuildSettings(client, guild.id, { create: false });
            const delay = settings?.tickets?.autoClose;
            if (!delay) continue;
            for (const ticket of await Ticket.find({ guildId: guild.id, status: { $ne: 'closed' } })) {
                const last = guild.channels.cache.get(ticket.channelId)?.lastMessageId;
                const activity = Math.max(new Date(ticket.createdAt).getTime(), last ? SnowflakeUtil.timestampFrom(last) : 0);
                if (Date.now() - activity > delay) await this.closeSilently(client, ticket, guild.members.me, 'Ticket inactif');
            }
        }
    },

    /** Une étoile sur un message de ticket le garde dans +stars. */
    async onStar(reaction, user) {
        if (reaction.emoji?.name !== '⭐') return;
        const ticket = await Ticket.findOne({ channelId: reaction.message.channelId, status: { $ne: 'closed' } });
        if (!ticket || ticket.stars?.some(s => s.id === reaction.message.id)) return;
        const message = reaction.message.partial ? await reaction.message.fetch() : reaction.message;
        const text = message.content || message.attachments.first()?.name || message.embeds[0]?.title || 'Message';
        await Ticket.updateOne({ _id: ticket._id }, { stars: [...(ticket.stars || []), { id: message.id, author: message.author.id, by: user.id, text: text.slice(0, 200) }].slice(-50) });
    },

    /**
     * Gérer le modal de ticket
     */
    async handleTicketModal(client, interaction) {
        await this.createTicket(client, interaction);
    },
};

TicketService.isTicketStaff = isTicketStaff;

module.exports = TicketService;
