'use strict';



module.exports = {
    name: 'remove',
    category: 'tickets',
    description: 'Retire un membre du ticket',
    usage: '<@membre>',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        return client.commands.get('ticket').run(client, message, ['remove', args.join(' ')]);
    },
};
