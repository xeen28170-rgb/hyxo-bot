'use strict';

const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'hack',
    category: 'fun',
    description: 'Simule un faux piratage d\'un membre',
    usage: '<@membre>',
    cooldown: 15,
    async run(_client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args.join(' '));
        if (!args.length || !member) return fail(message, 'Mentionne un membre.');
        const steps = ['Recherche du mot de passe…', 'Mot de passe trouvé : `jaimelespates123`', 'Lecture de l\'historique : 47 recherches « comment être drôle »', 'Téléchargement de sa collection de mèmes…', '**Piratage terminé.** Tout est faux, évidemment.'];
        const sent = await info(message, `Piratage de ${member.displayName}`, 'Connexion…');
        for (let i = 1; i <= steps.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 1500));
            await sent.edit({ embeds: [EmbedHelper.info(`Piratage de ${member.displayName}`, steps.slice(0, i).join('\n'))] }).catch(() => {});
        }
    },
};
