'use strict';

const Helpers = require('../../utils/helpers');
const Extras = require('../../services/serverExtrasService');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'delsticky',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Retire le message persistant d\'un salon',
    usage: '[#salon]',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        const stickies = { ...(message.guildSettings?.config?.stickies || {}) };
        if (!channel || !stickies[channel.id]) return fail(message, 'Aucun message persistant dans ce salon.');
        delete stickies[channel.id];
        await setConfig(client, message.guild.id, { 'config.stickies': stickies });
        await Extras.postSticky(channel);
        return ok(message, `Message persistant retiré de <#${channel.id}>.`);
    },
};
