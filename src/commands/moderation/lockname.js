'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'lockname',
    category: 'moderation',
    description: 'Verrouille le pseudo d\'un membre',
    usage: '<membre> [pseudo]',
    permissions: ['ManageNicknames'],
    botPermissions: ['ManageNicknames'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args);
        if (!target) return;
        if (!target.member?.manageable) return fail(message, 'Je ne peux pas renommer ce membre.');
        const nick = (args.slice(1).join(' ').trim() || target.member.displayName).slice(0, 32);
        await setConfig(client, message.guild.id, { [`config.lockedNames.${target.id}`]: nick });
        await target.member.setNickname(nick, `Pseudo verrouillé par ${message.author.tag}`);
        return ok(message, `Le pseudo de **${target.tag}** est verrouillé sur **${nick}**.`);
    },
};
