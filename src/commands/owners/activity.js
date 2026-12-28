'use strict';

const BotControl = require('../../services/botControlService');

module.exports = {
    name: 'activity',
    category: 'owners',
    ownerOnly: true,
    description: 'Change l\'activité du bot',
    usage: '[playing|listen|watch|compet|stream] <message>',
    async run(client, message, args) {
        const first = args[0]?.toLowerCase();
        if (first === 'remove' || first === 'off') return client.commands.get('removeactivity').run(client, message, []);
        const kind = first === 'playing' ? 'playto' : ['listen', 'watch', 'compet', 'stream'].includes(first) ? first : null;
        return BotControl.setActivity(client, message, kind || 'playto', kind ? args.slice(1) : args);
    },
};
