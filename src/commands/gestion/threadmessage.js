'use strict';

const { ok, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'threadmessage',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Message envoyé dans chaque fil ouvert par +discussion',
    usage: '<message> | off',
    permissions: ['ManageGuild'],
    async run(client, message, args) {
        const text = args.join(' ').trim();
        const current = message.guildSettings?.config?.threadMessage;
        if (!text) return info(message, 'Message des fils', current || 'Aucun message. Active d\'abord les fils automatiques avec `+discussion`.');
        await setConfig(client, message.guild.id, { 'config.threadMessage': text.toLowerCase() === 'off' ? null : text.slice(0, 2000) });
        return ok(message, text.toLowerCase() === 'off' ? 'Message des fils retiré.' : 'Ce message sera envoyé dans chaque nouveau fil automatique.');
    },
};
