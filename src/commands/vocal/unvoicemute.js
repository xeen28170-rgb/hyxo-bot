'use strict';

const { voiceTarget } = require('../../utils/voiceTarget');
const { ok } = require('../../utils/commandKit');


module.exports = {
    name: 'unvoicemute',
    aliases: ['voiceunmute'],
    category: 'vocal',
    description: 'Retire le mute vocal d\'un membre',
    usage: '<membre>',
    permissions: ['MuteMembers'],
    botPermissions: ['MuteMembers'],
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        await member.voice.setMute(false, `Par ${message.author.tag}`);
        return ok(message, `<@${member.id}> peut de nouveau parler.`);
    },
};
