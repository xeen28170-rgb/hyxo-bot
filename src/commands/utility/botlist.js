'use strict';

const Helpers = require('../../utils/helpers');
const { fail, sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'botlist',
    category: 'utility',
    description: 'Affiche les bots ajoutés par un membre',
    usage: '[membre]',
    permissions: ['ManageGuild'],
    botPermissions: ['ManageGuild'],
    cooldown: 5,
    async run(client, message, args) {
        const user = args[0] ? await Helpers.resolveUser(client, args[0], message.guild) : message.author;
        if (!user) return fail(message, 'Utilisateur introuvable.');
        const integrations = await message.guild.fetchIntegrations();
        const bots = integrations.filter(i => i.application?.bot && i.user?.id === user.id);
        return sendList(message, `Bots ajoutés par ${user.user?.username || user.username}`, bots.map(i => `<@${i.application.bot.id}> · ${i.application.name}`), { empty: 'Aucun bot retrouvé (Discord ne garde que les bots encore présents).' });
    },
};
