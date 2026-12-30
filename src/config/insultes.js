'use strict';

/** Personnalité du bot : une pique au hasard sous ses réponses. `false` pour un bot poli. */
const ENABLED = true;

// Vulgaire, mais rien sur l'origine, la religion, le physique, le genre ou l'orientation.
const LINES = {
    SUCCESS: [
        'C\'est fait, connard.',
        'Voilà, trou du cul. Et on dit merci qui ?',
        'Fait. T\'aurais pu te bouger le cul tout seul, grosse feignasse.',
        'C\'est bon, arrête de chialer, merdeux.',
        'Tiens, assisté de merde.',
        'Fait. Maintenant casse-toi, tête de nœud.',
        'Je me tape tout le boulot pendant que tu te grattes les couilles.',
        'De rien, enfoiré.',
        'C\'est réglé, dégage de là, sale con.',
        'Encore moi qui fais tout ici, bande de branleurs.',
    ],
    ERROR: [
        'Même ça t\'y arrives pas, gros connard.',
        'Apprends à taper, abruti fini.',
        'T\'as écrit ça avec le cul ou quoi ?',
        'Putain mais t\'es con ou tu t\'entraînes ?',
        'Lis l\'aide, tête de gland.',
        'C\'est pas le bot qui bugue, c\'est toi, trou du cul.',
        'Bravo, t\'as encore tout foiré, sombre merde.',
        'Ton clavier mérite mieux que toi, enfoiré.',
        'Raté, connard. Recommence.',
        'Tu me casses les couilles avec tes commandes de merde.',
    ],
    WARNING: [
        'Fais gaffe, connard.',
        'Je t\'aurai prévenu, tête de nœud.',
        'Réfléchis deux secondes, putain, ça te changera.',
        'Viens pas chialer après, trou du cul.',
        'Lis avant de cliquer, abruti fini.',
    ],
    INFO: [
        'Content, connard ?',
        'Tu m\'as dérangé pour cette merde ?',
        'Voilà ta réponse, tête de gland.',
        'Putain, quelle question de con.',
        'T\'as rien d\'autre à foutre, branleur ?',
        'On s\'en bat les couilles, mais voilà.',
    ],
    WIN: [
        'Pour une fois que tu sers à quelque chose, connard.',
        'T\'as eu un gros coup de cul, enfoiré.',
        'Prends pas le melon, tête de nœud.',
        'Les autres, vous êtes vraiment des merdes.',
        'Même un gros con a raison de temps en temps.',
    ],
    LOSE: [
        'Bande de gros connards.',
        'Pas un pour rattraper l\'autre, putain.',
        'Ma grand-mère aurait trouvé, bande de merdeux.',
        'Vous le faites exprès d\'être aussi cons ?',
        'Zéro pointé, tas de branleurs.',
    ],
};

let last = null;

/** Ligne en petit à ajouter à la fin d'un texte (vide si désactivé), jamais deux fois la même de suite. */
function insulte(kind) {
    const lines = ENABLED ? (LINES[kind] || []).filter(line => line !== last) : [];
    if (!lines.length) return '';
    last = lines[Math.floor(Math.random() * lines.length)];
    return `\n-# ${last}`;
}

module.exports = { insulte, LINES, ENABLED };
