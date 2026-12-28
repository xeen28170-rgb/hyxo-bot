'use strict';

const { voiceTarget } = require('../../utils/voiceTarget');
const { ok } = require('../../utils/commandKit');


module.exports = {
    name: 'voicedeaf',
    category: 'vocal',
    description: 'Met un membre en sourdine casque',
    usage: '<membre>',
    permissions: ['DeafenMembers'],
    botPermissions: ['DeafenMembers'],
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        await member.voice.setDeaf(true, `Par ${message.author.tag}`);
        return ok(message, `<@${member.id}> n'entend plus le vocal.`);
    },
};
