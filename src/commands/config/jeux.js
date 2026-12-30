'use strict';

const {
    ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelSelectMenuBuilder, ChannelType, RoleSelectMenuBuilder, StringSelectMenuBuilder,
} = require('discord.js');
const Guild = require('../../models/Guild');
const JeuxScore = require('../../models/JeuxScore');
const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');
const { getGuildSettings, invalidateGuildSettings } = require('../../utils/guildSettings');
const JeuxService = require('../../services/jeuxService');

const COLOR = 0x5865F2;
const PANEL_TTL = 10 * 60 * 1000;
const INTERVALS = [5, 10, 15, 30, 60, 120, 180, 360];
const DURATIONS = [30, 45, 60, 90, 120];
const NEED_CHANNEL = 'Choisis d\'abord le salon des jeux.';

const plural = (count, word) => `${count} ${word}${count > 1 ? 's' : ''}`;

async function leaderboard(guild, userId) {
    const top = await JeuxScore.top(guild.id, 10);
    const lines = top.length
        ? top.map((doc, i) => `**${i + 1}.** <@${doc.userId}> · ${plural(doc.points, 'point')}`)
        : ['Personne n\'a encore de point. Le premier qui gagne un jeu ouvre le classement.'];
    const mine = await JeuxScore.rank(guild.id, userId);
    return EmbedHelper.info('Classement des jeux', lines.join('\n'), {
        color: COLOR,
        footer: mine ? `Ta place : ${mine.position}/${mine.total} avec ${plural(mine.points, 'point')}` : undefined,
    });
}

function render(settings, notice) {
    const jeux = JeuxService.config(settings);
    return EmbedHelper.info('Panneau Jeux', [
        `**Statut** : ${jeux.enabled ? 'activé' : 'désactivé'}`,
        `**Salon** : ${jeux.channel ? `<#${jeux.channel}>` : 'non défini'}`,
        `**Rôle prévenu** : ${jeux.role ? `<@&${jeux.role}>` : 'aucun'}`,
        `**Un jeu toutes les** : ${plural(jeux.interval, 'minute')}`,
        `**Temps pour répondre** : ${jeux.duration} secondes`,
        '',
        'Tous les jeux sont mélangés : drapeaux, calculs, capitales, mots mélangés, mots à trous, nombre mystère, suites logiques, rapidité, culture, pays, mots à l\'envers, voyelles disparues, code secret, intrus, vrai ou faux, chiffres romains, nombres à ranger, conversions, contraires, devinettes, proverbes et bébés animaux. Le premier qui trouve gagne 1 point.',
        ...(notice ? ['', `**Dernière action** : ${notice}`] : []),
    ].join('\n'), { color: COLOR, footer: 'Le panneau se ferme après 10 minutes' });
}

function rows(id, settings, disabled = false) {
    const jeux = JeuxService.config(settings);
    const button = (key, label, style = ButtonStyle.Secondary) => new ButtonBuilder()
        .setCustomId(`${id}:${key}`).setLabel(label).setStyle(style).setDisabled(disabled);
    return [
        new ActionRowBuilder().addComponents(
            button('toggle', jeux.enabled ? 'Désactiver' : 'Activer', jeux.enabled ? ButtonStyle.Danger : ButtonStyle.Success),
            button('now', 'Lancer un jeu', ButtonStyle.Primary),
            button('top', 'Classement'),
            button('reset', 'Remettre le classement à zéro', ButtonStyle.Danger),
            button('close', 'Fermer'),
        ),
        new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder().setCustomId(`${id}:channel`).setPlaceholder('Salon des jeux')
                .setChannelTypes(ChannelType.GuildText).setMinValues(1).setMaxValues(1).setDisabled(disabled),
        ),
        new ActionRowBuilder().addComponents(
            new RoleSelectMenuBuilder().setCustomId(`${id}:role`).setPlaceholder('Rôle à prévenir (vide = aucun)')
                .setMinValues(0).setMaxValues(1).setDisabled(disabled),
        ),
        new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId(`${id}:rythm`).setPlaceholder('Fréquence et temps de réponse')
                .addOptions([
                    ...INTERVALS.map(m => ({ label: `Un jeu toutes les ${m} min`, value: `interval:${m}`, description: Number(jeux.interval) === m ? 'Réglage actuel' : undefined })),
                    ...DURATIONS.map(s => ({ label: `${s} secondes pour répondre`, value: `duration:${s}`, description: Number(jeux.duration) === s ? 'Réglage actuel' : undefined })),
                ])
                .setDisabled(disabled),
        ),
    ];
}

/** Réglages du serveur : une seule façon de les changer, pour le panneau et les sous-commandes. */
function controller(client, guild) {
    const guildId = guild.id;
    const load = () => getGuildSettings(client, guildId);
    const save = async updates => {
        await Guild.updateOne({ guildId }, updates);
        invalidateGuildSettings(client, guildId);
    };
    return {
        load,
        async enable() {
            const jeux = JeuxService.config(await load());
            if (!jeux.channel) return { error: NEED_CHANNEL };
            if (jeux.enabled) return { done: 'Les jeux sont déjà activés.' };
            await save({ 'jeux.enabled': true });
            const started = await JeuxService.play(client, guild, await load());
            return started
                ? { done: `Jeux activés dans <#${jeux.channel}> : le premier est lancé, puis un toutes les ${plural(jeux.interval, 'minute')}.` }
                : { done: `Jeux activés, mais je n'ai pas pu lancer le premier dans <#${jeux.channel}>. Vérifie que je peux y écrire et joindre des fichiers.` };
        },
        async disable() {
            await save({ 'jeux.enabled': false });
            JeuxService.stop(guildId);
            return { done: 'Jeux désactivés.' };
        },
        async setChannel(channel) {
            const me = guild.members.me;
            if (me && !channel.permissionsFor(me)?.has(['ViewChannel', 'SendMessages', 'AttachFiles'])) {
                return { error: `Je dois pouvoir voir ${channel}, y écrire et y joindre des fichiers.` };
            }
            await save({ 'jeux.channel': channel.id });
            const quiz = (await load()).quiz;
            const shared = quiz?.enabled && quiz.channel === channel.id
                ? ' Le quiz est activé dans ce même salon : les réponses risquent de se mélanger.' : '';
            return { done: `Les jeux seront lancés dans ${channel}.${shared}` };
        },
        async setRole(role) {
            if (!role) {
                await save({ 'jeux.role': null });
                return { done: 'Plus aucun rôle n\'est prévenu.' };
            }
            if (role.id === guildId) return { error: 'Choisis un vrai rôle, pas @everyone.' };
            await save({ 'jeux.role': role.id });
            const canPing = role.mentionable || guild.members.me?.permissions.has('MentionEveryone');
            return { done: `${role} sera prévenu à chaque jeu.${canPing ? '' : ' Attention : rends ce rôle mentionnable, sinon il ne recevra pas de notification.'}` };
        },
        async setRhythm(kind, value) {
            const [min, max] = kind === 'interval' ? [1, 1440] : [15, 300];
            if (!Number.isInteger(value) || value < min || value > max) return { error: `Donne un nombre entre ${min} et ${max}.` };
            await save({ [`jeux.${kind}`]: value });
            return { done: kind === 'interval' ? `Un jeu toutes les ${plural(value, 'minute')}.` : `${value} secondes pour répondre.` };
        },
        async launch() {
            const settings = await load();
            const { channel } = JeuxService.config(settings);
            if (!channel) return { error: NEED_CHANNEL };
            if (JeuxService.peek(guildId)) return { error: 'Un jeu est déjà en cours.' };
            return await JeuxService.play(client, guild, settings, { force: true })
                ? { done: `Jeu lancé dans <#${channel}>.` }
                : { error: `Impossible de lancer un jeu dans <#${channel}>. Vérifie que je peux y écrire et joindre des fichiers.` };
        },
    };
}

async function openPanel(client, message) {
    const id = `jeuxp:${message.id}`;
    const control = controller(client, message.guild);
    let settings = await control.load();
    const panel = await message.channel.send({ embeds: [render(settings)], components: rows(id, settings), allowedMentions: { parse: [] } });

    const collector = panel.createMessageComponentCollector({ time: PANEL_TTL });
    collector.on('collect', async interaction => {
        if (interaction.user.id !== message.author.id) {
            return interaction.reply({ content: 'Seule la personne qui a ouvert ce panneau peut l\'utiliser.', flags: 64 }).catch(() => {});
        }
        const key = interaction.customId.slice(id.length + 1);
        const view = notice => ({ embeds: [render(settings, notice)], components: rows(id, settings), allowedMentions: { parse: [] } });
        try {
            if (key === 'top') {
                return await interaction.reply({ embeds: [await leaderboard(message.guild, interaction.user.id)], flags: 64, allowedMentions: { parse: [] } });
            }
            if (key === 'reset') {
                const { confirmInteraction } = require('../../utils/commandConfirmation');
                if (!await confirmInteraction(interaction, 'Remettre à zéro le classement des jeux')) return;
                await JeuxScore.reset(message.guild.id);
                return await panel.edit(view('Classement remis à zéro.'));
            }
            if (key === 'close') {
                collector.stop('close');
                return await interaction.update({ embeds: [render(settings, 'Panneau fermé.')], components: rows(id, settings, true), allowedMentions: { parse: [] } });
            }

            // Lancer un jeu peut dépasser les 3 secondes laissées par Discord.
            await interaction.deferUpdate();
            let result = null;
            if (key === 'toggle') result = await (JeuxService.config(await control.load()).enabled ? control.disable() : control.enable());
            else if (key === 'now') result = await control.launch();
            else if (key === 'channel') {
                const channel = message.guild.channels.cache.get(interaction.values[0]);
                result = channel ? await control.setChannel(channel) : { error: 'Salon introuvable.' };
            } else if (key === 'role') {
                const role = interaction.values[0] ? message.guild.roles.cache.get(interaction.values[0]) : null;
                result = interaction.values[0] && !role ? { error: 'Rôle introuvable.' } : await control.setRole(role);
            } else if (key === 'rythm') {
                const [kind, value] = interaction.values[0].split(':');
                result = await control.setRhythm(kind, Number(value));
            }
            if (!result) return;
            settings = await control.load();
            await interaction.editReply(view(result.error || result.done));
        } catch (error) {
            if (error?.code === 10062 || error?.code === 40060) return;
            const notice = { content: `Action impossible : ${error.message}`, flags: 64 };
            if (interaction.deferred || interaction.replied) await interaction.followUp(notice).catch(() => {});
            else await interaction.reply(notice).catch(() => {});
        }
    });
    collector.on('end', (_, reason) => {
        if (reason !== 'close') panel.edit({ components: rows(id, settings, true) }).catch(() => {});
    });
}

module.exports = {
    name: 'jeux',
    aliases: ['jeu', 'games'],
    category: 'config',
    helpCategory: 'fun',
    description: 'Jeux automatiques dans un salon, avec un rôle prévenu : drapeaux, calculs, capitales, mots, nombre mystère… et un classement',
    usage: '[on/off | salon #salon | role @rôle/off | temps minutes | duree secondes | lancer | top]',
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        // Le classement est ouvert à tous ; le reste demande « Gérer le serveur ».
        if (['top', 'classement', 'leaderboard'].includes(sub)) {
            return message.channel.send({ embeds: [await leaderboard(message.guild, message.author.id)], allowedMentions: { parse: [] } });
        }
        if (!message.member.permissions.has('ManageGuild')) {
            return message.channel.send({ embeds: [EmbedHelper.error('Il faut la permission « Gérer le serveur » pour régler les jeux. Classement : `+jeux top`.')] });
        }
        const control = controller(client, message.guild);
        const rest = args.slice(1).join(' ').trim();
        const answer = result => message.channel.send({
            embeds: [result.error ? EmbedHelper.error(result.error) : EmbedHelper.success(result.done)], allowedMentions: { parse: [] },
        });

        switch (sub) {
            case undefined: return openPanel(client, message);
            case 'on': case 'activer': return answer(await control.enable());
            case 'off': case 'desactiver': case 'désactiver': return answer(await control.disable());
            case 'lancer': case 'now': return answer(await control.launch());
            case 'salon': case 'channel': {
                const channel = rest ? Helpers.resolveChannel(message.guild, rest) : message.channel;
                if (channel?.type !== ChannelType.GuildText) return answer({ error: 'Mentionne un salon textuel, par exemple `+jeux salon #jeux`.' });
                return answer(await control.setChannel(channel));
            }
            case 'role': case 'rôle': case 'ping': {
                if (['off', 'aucun'].includes(rest.toLowerCase())) return answer(await control.setRole(null));
                const role = Helpers.resolveRole(message.guild, rest);
                if (!role) return answer({ error: 'Mentionne le rôle à prévenir, par exemple `+jeux role @Jeux`, ou `+jeux role off` pour ne plus prévenir personne.' });
                return answer(await control.setRole(role));
            }
            case 'temps': case 'interval': return answer(await control.setRhythm('interval', Number(rest || NaN)));
            case 'duree': case 'durée': return answer(await control.setRhythm('duration', Number(rest || NaN)));
            default: return answer({ error: 'Option inconnue. Tape `+jeux` pour ouvrir le panneau.' });
        }
    },
};
