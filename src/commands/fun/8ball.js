'use strict';

const Fun = require('../../services/funService');
const { fail, info } = require('../../utils/commandKit');

const ANSWERS = ['Oui, c\'est certain.', 'Oui, sans aucun doute.', 'Très probablement.', 'Les signes disent oui.', 'Demande-moi plus tard.', 'Difficile à dire maintenant.', 'Je préfère ne pas répondre.', 'N\'y compte pas trop.', 'Non.', 'Les signes disent non.', 'Certainement pas.'];

module.exports = {
    name: '8ball',
    category: 'fun',
    description: 'Pose une question à la boule magique',
    usage: '<question>',
    async run(_client, message, args) {
        const question = args.join(' ').trim();
        if (!question) return fail(message, 'Pose une question.');
        return info(message, 'Boule magique', `**Question** · ${question.slice(0, 500)}\n**Réponse** · ${Fun.pick(ANSWERS)}`);
    },
};
