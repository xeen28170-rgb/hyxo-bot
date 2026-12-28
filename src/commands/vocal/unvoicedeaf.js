'use strict';

const { voiceTarget } = require('../../utils/voiceTarget');
const { ok } = require('../../utils/commandKit');


module.exports = {
    name: 'unvoicedeaf',
    aliases: ['voiceundeaf'],
    category: 'vocal',
    description: 'Retire la sourdine casque d\'un membre',
    usage: '<membre>',
    permissions: ['DeafenMembers'],
    botPermissions: ['DeafenMembers'],
    async run(_client, message, args) {
        const member = await voiceTarget(message, args);
        if (!member) return;
        await member.voice.setDeaf(false, `Par ${message.author.tag}`);
        return ok(message, `<@${member.id}> entend de nouveau le vocal.`);
    },
};
