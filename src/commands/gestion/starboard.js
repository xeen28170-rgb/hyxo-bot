'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'starboard',
    category: 'gestion',
    description: 'Recopie les messages les plus étoilés dans un salon',
    usage: '<salon> [étoiles] | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        if (args[0]?.toLowerCase() === 'off') {
            await setConfig(client, message.guild.id, { 'config.starboard': null });
            return ok(message, 'Starboard désactivé.');
        }
        const current = message.guildSettings?.config?.starboard;
        if (!args.length) return info(message, 'Starboard', current ? `<#${current.channelId}> à partir de **${current.count}** étoiles.` : 'Désactivé. `+starboard #salon 3` pour l\'activer.');
        const number = args.find(a => /^\d{1,3}$/.test(a));
        const channel = Helpers.resolveChannel(message.guild, args.filter(a => a !== number).join(' ')) || message.guild.channels.cache.get(current?.channelId);
        const count = parseInt(number, 10) || current?.count || 3;
        if (!channel?.isTextBased?.() || channel.isVoiceBased?.()) return fail(message, 'Salon introuvable.');
        await setConfig(client, message.guild.id, { 'config.starboard': { channelId: channel.id, count } });
        return ok(message, `Les messages avec **${count}** étoiles ou plus iront dans <#${channel.id}>.`);
    },
};
