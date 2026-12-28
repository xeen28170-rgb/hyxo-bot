'use strict';

const { toggleChannel } = require('../../utils/argKit');

module.exports = {
    name: 'ghostping',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Mentionne puis efface la mention des nouveaux membres dans un salon',
    usage: '[#salon] [on/off] | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleChannel(client, message, args, { key: 'ghostpingChannels', title: 'Ghostping à l\'arrivée', on: 'les nouveaux membres y seront mentionnés un instant.', off: 'plus de mention à l\'arrivée.' });
    },
};
