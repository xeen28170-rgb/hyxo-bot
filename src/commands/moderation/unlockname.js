'use strict';

const { modTarget } = require('../../utils/modTarget');
const { ok, fail, setConfig } = require('../../utils/commandKit');


module.exports = {
    name: 'unlockname',
    category: 'moderation',
    description: 'Déverrouille le pseudo d\'un membre',
    usage: '<membre>',
    permissions: ['ManageNicknames'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const locked = { ...(message.guildSettings?.config?.lockedNames || {}) };
        if (!locked[target.id]) return fail(message, 'Ce pseudo n\'est pas verrouillé.');
        delete locked[target.id];
        await setConfig(client, message.guild.id, { 'config.lockedNames': locked });
        return ok(message, `Le pseudo de **${target.tag}** est déverrouillé.`);
    },
};
