'use strict';

/** Embeds envoyés à l'arrivée, au départ ou au boost d'un membre. */

const { EmbedBuilder } = require('discord.js');
const Helpers = require('../utils/helpers');
const EmbedHelper = require('../utils/embedBuilder');
const { ok, fail, info, setConfig } = require('../utils/commandKit');

const LABELS = { join: 'arrivée', leave: 'départ', boost: 'boost' };
const DEFAULTS = {
    join: { title: 'Bienvenue', description: '{user} vient d\'arriver sur **{server}** ! Nous sommes maintenant {count}.' },
    leave: { title: 'Départ', description: '**{name}** a quitté **{server}**. Nous sommes maintenant {count}.' },
    boost: { title: 'Merci pour le boost', description: '{user} vient de booster **{server}** ! Total : {boosts} boost(s).' },
};

function fill(text, member) {
    const values = {
        user: `<@${member.id}>`, name: member.displayName || member.user?.username || 'Membre', server: member.guild.name,
        count: String(member.guild.memberCount), boosts: String(member.guild.premiumSubscriptionCount || 0),
    };
    return String(text).replace(/\{(user|name|server|count|boosts)\}/g, (_, key) => values[key]);
}

function build(kind, config, member) {
    const data = { ...DEFAULTS[kind], ...config };
    const embed = new EmbedBuilder().setColor(data.color ?? EmbedHelper.Colors.PRIMARY)
        .setTitle(fill(data.title, member).slice(0, 256)).setDescription(fill(data.description, member).slice(0, 4000));
    const avatar = member.user?.displayAvatarURL?.();
    if (avatar) embed.setThumbnail(avatar);
    if (data.image) embed.setImage(data.image);
    return embed;
}

const EventEmbeds = {
    async onEvent(kind, member, settings) {
        const config = settings?.config?.eventEmbeds?.[kind];
        const channel = config?.enabled && member.guild.channels.cache.get(config.channelId);
        if (!channel?.isTextBased?.()) return;
        await channel.send({ embeds: [build(kind, config, member)], allowedMentions: { parse: [] }, raw: true }).catch(() => {});
    },

    async command(client, message, args, kind) {
        const config = message.guildSettings?.config?.eventEmbeds?.[kind] || {};
        const sub = args[0]?.toLowerCase();
        const save = updates => setConfig(client, message.guild.id, Object.fromEntries(Object.entries(updates).map(([k, v]) => [`config.eventEmbeds.${kind}.${k}`, v])));
        const rest = args.slice(1).join(' ').trim();
        const p = message.guildSettings?.prefix || client.prefix;
        const name = `${p}${kind}embed`;

        if (!sub || sub === 'list') {
            await info(message, `Embed de ${LABELS[kind]}`, [
                `**État** · ${config.enabled ? 'activé' : 'désactivé'}`,
                `**Salon** · ${config.channelId ? `<#${config.channelId}>` : 'aucun'}`,
                '',
                `\`${name} enable #salon\` · \`${name} disable\``,
                `\`${name} create <titre> | <texte>\` · \`${name} color #8C78FA\` · \`${name} image <lien>\``,
                'Variables : `{user}` `{name}` `{server}` `{count}` `{boosts}`',
            ].join('\n'));
            return message.channel.send({ embeds: [build(kind, config, message.member)], allowedMentions: { parse: [] }, raw: true });
        }
        if (['disable', 'off'].includes(sub)) {
            await save({ enabled: false });
            return ok(message, `Embed de ${LABELS[kind]} **désactivé**.`);
        }
        if (['enable', 'on', 'channel', 'salon'].includes(sub)) {
            const channel = args[1] ? Helpers.resolveChannel(message.guild, args[1]) : message.guild.channels.cache.get(config.channelId) || message.channel;
            if (!channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
            await save({ enabled: true, channelId: channel.id });
            return ok(message, `Embed de ${LABELS[kind]} activé dans <#${channel.id}>.`);
        }
        if (['create', 'edit'].includes(sub)) {
            const [title, ...text] = rest.split('|').map(s => s.trim());
            if (!title || !text.join('')) return fail(message, `Exemple : \`${name} create Bienvenue | Salut {user} !\``);
            await save({ title: title.slice(0, 256), description: text.join(' | ').slice(0, 3000) });
        } else if (sub === 'color' || sub === 'couleur') {
            if (!/^#?[0-9a-f]{6}$/i.test(rest)) return fail(message, 'Couleur invalide. Exemple : `#8C78FA`.');
            await save({ color: parseInt(rest.replace('#', ''), 16) });
        } else if (sub === 'image') {
            if (rest !== 'off' && !/^https:\/\/\S+$/.test(rest)) return fail(message, 'Le lien doit commencer par https:// (ou `off`).');
            await save({ image: rest === 'off' ? null : rest });
        } else return fail(message, 'Option inconnue : `create`, `color`, `image`, `enable`, `disable` ou `list`.');
        return ok(message, `Embed de ${LABELS[kind]} mis à jour.${config.enabled ? '' : ` Active-le avec \`${name} enable #salon\`.`}`);
    },
};

module.exports = EventEmbeds;
