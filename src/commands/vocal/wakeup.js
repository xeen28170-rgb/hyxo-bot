'use strict';

const { ChannelType } = require('discord.js');
const Helpers = require('../../utils/helpers');
const { voiceTarget } = require('../../utils/voiceTarget');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'wakeup',
    category: 'vocal',
    description: 'Réveille un membre en le déplaçant plusieurs fois en vocal',
    usage: '<membre>',
    permissions: ['MoveMembers'],
    botPermissions: ['MoveMembers'],
    cooldown: 30,
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        const home = member.voice.channel;
        const other = message.guild.channels.cache.find(c => c.type === ChannelType.GuildVoice && c.id !== home.id && c.permissionsFor(message.guild.members.me)?.has(['Connect', 'MoveMembers']));
        if (!other) return fail(message, 'Il faut un deuxième salon vocal accessible au bot.');
        for (let i = 0; i < 4; i++) {
            if (!member.voice.channelId) return fail(message, 'Ce membre a quitté le vocal.');
            await member.voice.setChannel(i % 2 ? home : other, `Réveil par ${message.author.tag}`);
            await Helpers.sleep(700);
        }
        return ok(message, `<@${member.id}> devrait être réveillé.`);
    },
};
