'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'autoclose',
    category: 'tickets',
    description: 'Ferme tout seul les tickets inactifs',
    usage: '<durée> | off',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageChannels'],
    async run(client, message, args) {
        const current = message.guildSettings?.tickets?.autoClose;
        if (!args[0]) return info(message, 'Fermeture automatique', current ? `Après **${Helpers.formatDuration(current)}** sans message.` : 'Désactivée. Exemple : `+autoclose 48h`.');
        if (args[0].toLowerCase() === 'off') {
            await setConfig(client, message.guild.id, { 'tickets.autoClose': null });
            return ok(message, 'Fermeture automatique **désactivée**.');
        }
        const delay = Helpers.parseDuration(args[0]);
        if (!delay || delay < 30 * 60_000 || delay > 90 * 86_400_000) return fail(message, 'Durée invalide : entre 30 minutes et 90 jours.');
        await setConfig(client, message.guild.id, { 'tickets.autoClose': delay });
        return ok(message, `Un ticket sans message depuis **${Helpers.formatDuration(delay)}** sera fermé.`);
    },
};
