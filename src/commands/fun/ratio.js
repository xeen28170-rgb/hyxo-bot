'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'ratio',
    category: 'fun',
    description: 'Ratio un membre',
    usage: '<@membre>',
    cooldown: 5,
    async run(_client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args.join(' '));
        if (!args.length || !member) return fail(message, 'Mentionne un membre.');
        const sent = await info(message, 'Ratio', `<@${message.author.id}> ratio <@${member.id}>. Réagissez pour valider.`);
        return sent.react('👍').catch(() => {});
    },
};
