'use strict';

const Helpers = require('../../utils/helpers');
const { voiceTarget } = require('../../utils/voiceTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'vmove',
    category: 'vocal',
    description: 'Déplace un membre dans un salon vocal',
    usage: '<membre> [salon]',
    permissions: ['MoveMembers'],
    botPermissions: ['MoveMembers'],
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        const channel = args[1] ? Helpers.resolveChannel(message.guild, args.slice(1).join(' ')) : message.member.voice.channel;
        if (!channel?.isVoiceBased?.()) return fail(message, 'Indique un salon vocal, ou rejoins-en un.');
        await member.voice.setChannel(channel, `Par ${message.author.tag}`);
        return ok(message, `<@${member.id}> déplacé dans <#${channel.id}>.`);
    },
};
