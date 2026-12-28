'use strict';



module.exports = {
    name: 'hereping',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Mentionne les membres en ligne',
    usage: '[message]',
    permissions: ['MentionEveryone'],
    cooldown: 30,
    async run(_client, message, args) {
        return message.channel.send({ content: `@here ${args.join(' ').slice(0, 1800)}`.trim(), allowedMentions: { parse: ['everyone'] }, raw: true });
    },
};
