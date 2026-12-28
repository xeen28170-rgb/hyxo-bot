'use strict';

const { fail, info } = require('../../utils/commandKit');

const ARTICLES = {
    antiraid: { title: 'Protéger son serveur', text: '1. `+secur` puis **Standard** pour activer les protections.\n2. Place le rôle du bot tout en haut de la liste des rôles.\n3. `+wl add @membre` pour les personnes de confiance.\n4. Dans `+secur` > **Logs**, crée les salons de logs.\n5. `+antiban limit 5`, `+antiban sanction kick`… pour ajuster.' },
    moderation: { title: 'Modérer', text: '`+warn`, `+mute`, `+kick`, `+ban` acceptent une raison.\n`+tempmute @membre 1h` et `+tempban @membre 7d` se lèvent tout seuls.\n`+sanctions @membre` montre l\'historique, `+addnote` ajoute une note privée au staff.\n`+autowarn 3 timeout` sanctionne automatiquement au 3e avertissement.' },
    logs: { title: 'Configurer les logs', text: '`+logs` affiche et modifie les salons de logs.\nDans `+secur` > **Logs**, le bouton **Créer tous les salons** prépare tout.' },
    vocal: { title: 'Gérer les vocaux', text: '`+antijoin add <salon>` interdit un vocal.\n`+blvoc @membre` interdit tous les vocaux à un membre.\n`+antijoinvoc on` réserve les vocaux à la whitelist vocale (`+vwl @membre`).' },
};

module.exports = {
    name: 'articles',
    category: 'utility',
    description: 'Affiche les guides du bot',
    usage: '[guide]',
    async run(_client, message, args) {
        const key = args[0]?.toLowerCase();
        const article = ARTICLES[key];
        if (article) return info(message, article.title, article.text);
        if (key) return fail(message, `Guides disponibles : ${Object.keys(ARTICLES).map(k => `\`${k}\``).join(', ')}.`);
        return info(message, 'Guides', Object.entries(ARTICLES).map(([k, a]) => `\`+articles ${k}\` · ${a.title}`).join('\n'));
    },
};
