'use strict';

const BotControl = require('../../services/botControlService');
const { ok, fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'maxserv',
    category: 'owners',
    description: 'Limite le nombre de serveurs du bot (0 = illimité)',
    usage: '[nombre]',
    ownerOnly: true,
    async run(client, message, args) {
        if (!args[0]) return info(message, 'Serveurs maximum', `**${BotControl.state.maxServers || 'Illimité'}** · le bot est sur ${client.guilds.cache.size} serveur(s).`);
        const max = Number(args[0]);
        if (!Number.isInteger(max) || max < 0 || max > 10_000) return fail(message, 'Indique un nombre, ou 0 pour illimité.');
        await BotControl.save({ maxServers: max });
        return ok(message, max ? `Limite : **${max}** serveur(s). Au-delà, je quitte le nouveau serveur. Ceux où je suis déjà ne changent pas.` : 'Nombre de serveurs **illimité**.');
    },
};
