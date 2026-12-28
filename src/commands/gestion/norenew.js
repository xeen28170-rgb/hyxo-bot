'use strict';

const { toggleChannel } = require('../../utils/argKit');

module.exports = {
    name: 'norenew',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Empêche +renew de recréer un salon',
    usage: '[#salon] [on/off] | list',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        return toggleChannel(client, message, args, { key: 'noRenewChannels', title: 'Salons protégés de +renew', on: 'ce salon ne peut plus être recréé avec +renew.', off: 'ce salon peut de nouveau être recréé.' });
    },
};
