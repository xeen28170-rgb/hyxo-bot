'use strict';

const Helpers = require('../../utils/helpers');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'everping',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Mentionne tout le monde, ou un rôle',
    usage: '[@rôle] [message]',
    permissions: ['MentionEveryone'],
    cooldown: 30,
    async run(_client, message, args) {
        const role = /^<@&\d+>$|^\d{15,}$/.test(args[0] || '') ? Helpers.resolveRole(message.guild, args[0]) : null;
        if (role && !role.mentionable && !message.member.permissions.has('MentionEveryone')) return fail(message, 'Tu ne peux pas mentionner ce rôle.');
        const text = (role ? args.slice(1) : args).join(' ').slice(0, 1800);
        return message.channel.send({ content: `${role ? `<@&${role.id}>` : '@everyone'} ${text}`.trim(), allowedMentions: role ? { roles: [role.id] } : { parse: ['everyone'] }, raw: true });
    },
};
