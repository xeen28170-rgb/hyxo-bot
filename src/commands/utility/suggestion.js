'use strict';

const { getEmoji } = require('../../config/emojis');

const EmbedHelper = require('../../utils/embedBuilder');
const { getGuildSettings } = require('../../utils/guildSettings');
const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'suggestion',
    aliases: ['suggest'],
    category: 'utility',
    description: 'Poste une suggestion sur le serveur',
    usage: '<message> | on [salon] | off',
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'lb' || sub === 'leaderboard') {
            return message.channel.send({ embeds: [EmbedHelper.info('🏆 Leaderboard Suggestions', 'Voici les suggestions les mieux notées :\n\n*Bientôt disponible*', { color: 0xFF0000 })] });
        }

        if (sub === 'settings' || sub === 'config') {
            return message.channel.send({ embeds: [EmbedHelper.info('Suggestions', '`+suggestion on #salon` pour les activer, `+suggestion off` pour les couper.')] });
        }

        // « +suggestion on #salon » configure ; un membre peut quand même écrire une phrase qui commence par « on ».
        if ((sub === 'off' && args.length === 1) || (sub === 'on' && args.length <= 2)) {
            if (!message.member.permissions.has('ManageGuild')) return fail(message, 'Il faut la permission Gérer le serveur.');
            const target = sub === 'off' ? null : args[1] ? Helpers.resolveChannel(message.guild, args[1]) : message.channel;
            if (sub === 'on' && !target?.isTextBased?.()) return fail(message, 'Salon introuvable.');
            await setConfig(client, message.guild.id, { 'config.suggestionChannel': target?.id || null });
            return ok(message, target ? `Les suggestions iront dans <#${target.id}>.` : 'Suggestions désactivées.');
        }

        const settings = message.guildSettings || await getGuildSettings(client, message.guild.id, { create: false });
        const channelId = settings?.config?.suggestionChannel;
        
        const prefix = message.guildSettings?.prefix || client.prefix;
        if (!channelId) return message.channel.send({ embeds: [EmbedHelper.error(`Le salon de suggestions n'est pas configuré. Un admin doit faire \`${prefix}suggestion on #salon\`.`)] });
        
        const channel = message.guild.channels.cache.get(channelId);
        if (!channel) return message.channel.send({ embeds: [EmbedHelper.error('Salon de suggestions introuvable.')] });

        const content = args.join(' ');
        if (!content) return message.channel.send({ embeds: [EmbedHelper.error('Veuillez fournir votre suggestion.')] });

        const embed = EmbedHelper.info('💡 Nouvelle suggestion', content, { color: 0xFF0000 });
        embed.setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL({ dynamic: true }) });
        embed.setFooter({ text: `ID: ${message.author.id}` });

        const msg = await channel.send({ embeds: [embed] });
        await msg.react(getEmoji('SUCCESS'));
        await msg.react(getEmoji('ERROR'));

        message.channel.send({ embeds: [EmbedHelper.success('Votre suggestion a été envoyée !')] });
    },
};
