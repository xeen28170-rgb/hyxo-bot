'use strict';

const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const MessageAutomation = require('../../services/messageAutomationService');
const { ok, fail, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'confession',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Envoie une confession anonyme, ou configure les confessions',
    usage: '<texte> | on [salon] | off | logs <salon>',
    cooldown: 10,
    async run(client, message, args) {
        const config = message.guildSettings?.config?.confession || {};
        const sub = args[0]?.toLowerCase();
        const admin = message.member.permissions.has('ManageGuild');
        if (admin && ['on', 'off', 'logs'].includes(sub)) {
            const channel = args[1] ? Helpers.resolveChannel(message.guild, args.slice(1).join(' ')) : message.channel;
            if (sub !== 'off' && !channel?.isTextBased?.()) return fail(message, 'Salon introuvable.');
            if (sub === 'logs') {
                await setConfig(client, message.guild.id, { 'config.confession.logs': channel.id });
                return ok(message, `Les auteurs des confessions seront notés dans <#${channel.id}>.`);
            }
            await setConfig(client, message.guild.id, { 'config.confession.enabled': sub === 'on', ...(sub === 'on' ? { 'config.confession.channel': channel.id } : {}) });
            return ok(message, sub === 'on' ? `Confessions activées dans <#${channel.id}>. \`+confession logs #salon\` pour garder une trace des auteurs.` : 'Confessions désactivées.');
        }
        // Le message d'origine disparaît sans passer dans +snipe ni dans les logs.
        MessageAutomation.silentDelete(message);
        const target = message.guild.channels.cache.get(config.channel);
        if (!config.enabled || !target) return fail(message, 'Les confessions ne sont pas activées.');
        const text = args.join(' ').trim();
        if (!text) return fail(message, 'Écris ta confession après la commande.');
        const logs = message.guild.channels.cache.get(config.logs);
        await target.send({ embeds: [EmbedHelper.info('Confession anonyme', text.slice(0, 2000), { footer: logs ? 'Le staff peut retrouver l\'auteur en cas d\'abus' : undefined })], allowedMentions: { parse: [] } });
        if (logs) await logs.send({ embeds: [EmbedHelper.info('Auteur d\'une confession', `<@${message.author.id}> (\`${message.author.id}\`)\n${text.slice(0, 1500)}`)], allowedMentions: { parse: [] } }).catch(() => {});
        return ok(message, `Confession envoyée.${logs ? ' Le staff peut voir qui l\'a écrite.' : ''}`);
    },
};
