'use strict';



module.exports = {
    name: 'blacklist',
    category: 'owners',
    description: 'Blackliste un membre du bot, sur tous ses serveurs',
    usage: '<@membre> [raison]',
    ownerOnly: true,
    async run(client, message, args) {
        if (!args[0]) return client.commands.get('bllist').run(client, message, []);
        return client.commands.get('bl').run(client, message, args);
    },
};
