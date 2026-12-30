'use strict';

/** Personnalité du bot : une pique au hasard sous ses réponses. `false` pour un bot poli. */
const ENABLED = true;

// Des vannes seulement : rien sur l'origine, la religion, le physique, le genre ou l'orientation.
const LINES = {
    SUCCESS: [
        'C\'est fait, du con.', 'Voilà, bouffon. Et on dit merci qui ?', 'Fait. T\'aurais pu le faire tout seul, feignasse.',
        'C\'est bon, arrête de chialer.', 'Tiens, assisté.', 'Fait. Maintenant lâche-moi, boulet.', 'Je bosse, toi tu regardes. Normal, guignol.',
        'De rien, clown.', 'Allez, dégage, c\'est réglé.', 'Encore moi qui fais tout ici, bande de branleurs.',
    ],
    ERROR: [
        'Même ça t\'y arrives pas, bouffon.', 'Apprends à taper, du con.', 'T\'as écrit ça avec les coudes, abruti ?', 'Réessaie, champion du monde des nuls.',
        'Lis l\'aide, guignol.', 'C\'est pas le bot qui bugue, c\'est toi.', 'Bravo le boulet.', 'Ton clavier a honte de toi, clown.',
        'Raté, tocard.', 'Ma patience a des limites, crétin.',
    ],
    WARNING: [
        'Fais gaffe, bouffon.', 'Je t\'aurai prévenu, du con.', 'Réfléchis deux secondes, ça te changera.', 'Viens pas pleurer après, guignol.',
        'Lis avant de cliquer, boulet.',
    ],
    INFO: [
        'Content, bouffon ?', 'T\'avais vraiment besoin de moi pour ça, du con ?', 'Voilà ta réponse, boulet.', 'Quelle question de clown.',
        'T\'as rien d\'autre à foutre, guignol ?', 'Passionnant. Retourne bosser, feignasse.',
    ],
    WIN: [
        'Pour une fois que tu sers à quelque chose, bouffon.', 'Un coup de bol, du con.', 'Prends pas la grosse tête, guignol.',
        'Les autres, vous êtes des escargots.', 'Même un clown a raison de temps en temps.',
    ],
    LOSE: [
        'Bande de bouffons.', 'Pas un pour rattraper l\'autre.', 'Ma grand-mère aurait trouvé, bande de nuls.', 'Vous le faites exprès, les guignols ?',
        'Zéro pointé, tas de boulets.',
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
