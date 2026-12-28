'use strict';

const { voiceTarget } = require('../../utils/voiceTarget');
const { ok } = require('../../utils/commandKit');


module.exports = {
    name: 'voicemute',
    category: 'vocal',
    description: 'Mute un membre en vocal',
    usage: '<membre>',
    permissions: ['MuteMembers'],
    botPermissions: ['MuteMembers'],
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        await member.voice.setMute(true, `Par ${message.author.tag}`);
        return ok(message, `<@${member.id}> est muet en vocal.`);
    },
};
