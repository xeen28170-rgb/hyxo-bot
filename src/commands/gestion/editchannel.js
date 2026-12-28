'use strict';

const { PermissionFlagsBits } = require('discord.js');
const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'editchannel',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Modifie un réglage d\'un salon',
    usage: '<#salon> <nom/sujet/slowmode/nsfw/limite/bitrate/categorie/position> <valeur>',
    permissions: ['ManageChannels'],
    botPermissions: ['ManageChannels'],
    async run(_client, message, args) {
        const channel = Helpers.resolveChannel(message.guild, args[0]);
        const option = args[1]?.toLowerCase();
        const value = args.slice(2).join(' ').trim();
        if (!channel || !option || !value) return fail(message, 'Exemple : `+editchannel #general sujet Bienvenue ici`. Options : nom, sujet, slowmode, nsfw, limite, bitrate, categorie, position.');
        if (!channel.permissionsFor(message.member)?.has(PermissionFlagsBits.ManageChannels)) return fail(message, 'Tu ne peux pas gérer ce salon.');
        const number = parseInt(value, 10);
        const bool = ['on', 'oui', 'true'].includes(value.toLowerCase());
        let patch;
        if (['nom', 'name'].includes(option)) patch = { name: value.slice(0, 100) };
        else if (['sujet', 'topic'].includes(option)) patch = { topic: value.toLowerCase() === 'off' ? null : value.slice(0, 1024) };
        else if (option === 'slowmode') {
            const seconds = ['0', 'off'].includes(value.toLowerCase()) ? 0 : Math.floor((Helpers.parseDuration(value) || 0) / 1000) || null;
            if (seconds === null || seconds > 21600) return fail(message, 'Durée invalide (6 heures maximum).');
            patch = { rateLimitPerUser: seconds };
        } else if (option === 'nsfw') patch = { nsfw: bool };
        else if (['limite', 'limit'].includes(option) && channel.isVoiceBased() && number >= 0 && number <= 99) patch = { userLimit: number };
        else if (option === 'bitrate' && channel.isVoiceBased() && number >= 8 && number <= message.guild.maximumBitrate / 1000) patch = { bitrate: number * 1000 };
        else if (option === 'position' && number >= 0) patch = { position: number };
        else if (['categorie', 'catégorie', 'category'].includes(option)) {
            const parent = value.toLowerCase() === 'off' ? null : Helpers.resolveCategory(message.guild, value);
            if (value.toLowerCase() !== 'off' && !parent) return fail(message, 'Catégorie introuvable.');
            patch = { parent: parent?.id || null, lockPermissions: false };
        }
        if (!patch) return fail(message, 'Option ou valeur invalide pour ce type de salon.');
        await channel.edit({ ...patch, reason: `Par ${message.author.tag}` });
        return ok(message, `<#${channel.id}> : **${option}** mis à jour.`);
    },
};
