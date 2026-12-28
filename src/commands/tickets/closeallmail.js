'use strict';

const Mail = require('../../services/mailService');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'closeallmail',
    category: 'tickets',
    description: 'Ferme tous les mails ouverts du serveur',
    usage: '',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageChannels'],
    cooldown: 30,
    async run(client, message) {
        const open = Mail.list(message.guild.id);
        if (!open.length) return fail(message, 'Aucun mail ouvert.');
        for (const mail of open) await Mail.close(client, message.guild, mail.channelId, message.author);
        return ok(message, `**${open.length}** mail(s) fermé(s).`);
    },
};
