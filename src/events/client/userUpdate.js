'use strict';

const RoleTools = require('../../services/roleToolsService');

module.exports = {
    name: 'userUpdate',
    async run(client, before, after) {
        await RoleTools.onUserUpdate(client, before, after);
    },
};
