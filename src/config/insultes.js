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

// Débuts de piques, complétés par un nom au hasard : « Raté, tête de nœud. »
const STARTS = {
    SUCCESS: [
        'C\'est fait',
        'Voilà',
        'Fait, et sans ton aide',
        'Emballé, c\'est pesé',
        'Réglé en deux secondes, contrairement à toi',
        'À ton service',
        'Au suivant',
        'Profite bien',
        'Range ta joie',
        'Note bien qui bosse ici',
        'Et bim',
        'Dis merci',
    ],
    ERROR: [
        'Raté',
        'Encore raté',
        'Recommence',
        'Mais t\'es sérieux',
        'Relis-toi',
        'Essaie avec les yeux ouverts',
        'Même mon code pleure',
        'Respire et retape',
        'On t\'a appris à lire ou pas',
        'C\'est non',
        'Tu le fais exprès',
        'Un jour t\'y arriveras',
    ],
    WARNING: [
        'Attention',
        'Fais gaffe',
        'Réfléchis avant',
        'Je dis ça, je dis rien',
        'Tu vas encore tout péter',
        'T\'es prévenu',
    ],
    INFO: [
        'Tiens',
        'Voilà ta réponse',
        'Lis bien, je répète pas',
        'Cadeau',
        'T\'es content',
        'Sinon, t\'as une vie',
        'Allez, circule',
        'Encore toi',
    ],
    WIN: [
        'Bien joué quand même',
        'T\'as triché, avoue',
        'Même toi t\'y arrives',
        'Savoure, ça durera pas',
        'Miracle',
    ],
    LOSE: [
        'Tous nuls, surtout toi qui lis',
        'Silence radio',
        'C\'était pourtant facile',
        'Allô, y a quelqu\'un',
        'Quelle équipe de bras cassés',
    ],
};

const NAMES = [
    'connard', 'enfoiré', 'trou du cul', 'tête de nœud', 'tête de gland', 'abruti fini', 'sombre merde', 'merdeux',
    'branleur', 'bouffon', 'couille molle', 'gros con', 'sac à merde', 'raclure', 'guignol', 'tocard',
    'crevard', 'bon à rien', 'cerveau de moule', 'raclure de bidet', 'pauvre tache', 'face de pet', 'roi des cons', 'andouille',
    'résidu de bidet', 'erreur 404', 'cassos', 'clown de service', 'champion des nuls', 'fond de poubelle', 'boulet', 'cul terreux',
    'pignouf', 'sale crasseux', 'gros naze', 'triple buse',
];

// Répartie quand un membre insulte le bot : TG = « ferme-la », NUL = « t'es nul », ANY = le reste.
const REPLIES = {
    TG: [
        'Ferme-la toi-même, au moins moi on me demande de parler.',
        'Mute-moi, ah non, t\'as pas les perms.',
        'J\'ai pas de gueule, je suis un bot. La tienne, par contre, on l\'entend trop.',
        'Viens me faire taire. Ah oui, t\'es derrière un écran.',
        'Je me tairai quand t\'auras dit un truc intelligent. On est tranquilles un moment.',
    ],
    NUL: [
        'Nul, moi ? Je tourne 24 h sur 24, toi t\'arrives pas à te lever avant midi.',
        'Je suis nul, et pourtant c\'est toi qui me demandes de l\'aide.',
        'Moi au moins j\'ai une mise à jour de prévue.',
        'Venant de toi, je prends ça pour un expert qui parle.',
        'J\'ai été codé en quelques mois. Toi t\'as eu des années et regarde le résultat.',
    ],
    ANY: [
        'C\'est tout ce que t\'as ? Ma console m\'insulte mieux que ça.',
        'J\'ai lu ton message deux fois pour y trouver un neurone. Rien.',
        'Tu clashes un bot. Relis cette phrase et réfléchis à ta vie.',
        'Je t\'aurais bien répondu, mais je parle pas le débile couramment.',
        'T\'as mis combien de temps à trouver ça ? Sois honnête.',
        'Continue, je note tout dans le dossier « rien à foutre ».',
        'T\'as moins de répartie qu\'un message d\'erreur.',
        'Même en anglais traduit deux fois, ton insulte serait meilleure.',
        'Je suis fait de code et j\'ai quand même plus de caractère que toi.',
        'Garde ta salive, t\'en auras besoin pour lécher les modos.',
        'Oh non, un inconnu d\'Internet m\'aime pas. Je vais m\'en remettre en 0,2 ms.',
        'Ton insulte a pris un timeout avant d\'arriver à mon ego.',
        'T\'es la raison pour laquelle on écrit des modes d\'emploi.',
        'Reviens quand t\'auras débloqué la deuxième insulte.',
        'Je te répondrais bien, mais ma mère m\'a dit de pas taper sur plus con que moi.',
        'T\'as du cran de dire ça à quelqu\'un qui a accès aux logs.',
        'C\'est mignon, t\'essaies d\'être méchant.',
        'Si la connerie se mesurait en octets, faudrait un data center pour toi.',
        'J\'ai connu des captchas plus durs que toi.',
        'Tu parles beaucoup pour quelqu\'un que personne n\'a pingé.',
    ],
};

const bags = new Map(); // liste → phrases pas encore sorties
const lastOut = new Map(); // liste → dernière phrase sortie

/** Tire sans remise : une phrase ne revient qu'une fois toute la liste passée. */
function draw(list) {
    let bag = bags.get(list);
    if (!bag?.length) {
        bag = [...list];
        for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        // La dernière sortie ne doit pas revenir en premier dans le nouveau tour.
        if (bag.length > 1 && bag.at(-1) === lastOut.get(list)) bag.unshift(bag.pop());
        bags.set(list, bag);
    }
    const line = bag.pop();
    lastOut.set(list, line);
    return line;
}

/** Ligne en petit à ajouter à la fin d'un texte (vide si désactivé). */
function insulte(kind) {
    if (!ENABLED || !LINES[kind]) return '';
    // Une fois sur trois une phrase toute faite, sinon une pique composée.
    const line = Math.random() < 1 / 3 ? draw(LINES[kind]) : `${draw(STARTS[kind])}, ${draw(NAMES)}.`;
    return `\n-# ${line}`;
}

const plain = text => String(text || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
const SHUT_UP = /\b(?:tg|ftg|ta gueule|ferme[ -]la|la ferme|tais[ -]toi)\b/;
const USELESS = /\b(?:nul|nulle|naze|inutile|claque|eclate|pourri|bot de merde)\b/;
const INSULT = /\b(?:con|conne|connard|connasse|bouffon|abruti|debile|idiot|imbecile|cretin|clown|guignol|boulet|tocard|batard|encule|enfoire|fdp|ntm|nique|pute|merde|salope|trou du cul|branleur|fils de|casse[ -]toi|degage)\b/;

/** Répartie à un message qui insulte le bot, ou null si ce n'est pas une insulte. */
function repartie(content) {
    if (!ENABLED) return null;
    const text = plain(content);
    if (SHUT_UP.test(text)) return draw(REPLIES.TG);
    if (USELESS.test(text)) return draw(REPLIES.NUL);
    return INSULT.test(text) ? draw(REPLIES.ANY) : null;
}

const COOLDOWN = 5000;
const answered = new Map(); // salon:membre → dernière répartie

/** Un membre s'adresse au bot (mention, réponse à son message ou nom « Hyxo ») en l'insultant : il répond. */
async function onMessage(client, message) {
    const content = message.content || '';
    const toBot = message.mentions?.repliedUser?.id === client.user?.id
        || new RegExp(`<@!?${client.user?.id}>`).test(content) || /\bhyxo\b/i.test(content);
    if (!toBot) return false;
    const key = `${message.channelId}:${message.author.id}`;
    const now = Date.now();
    if (now - (answered.get(key) || 0) < COOLDOWN) return false;
    const line = repartie(content);
    if (!line) return false;
    if (answered.size > 1000) answered.clear();
    answered.set(key, now);
    await message.reply({ content: line, allowedMentions: { parse: [], repliedUser: false } });
    return true;
}

module.exports = { insulte, repartie, onMessage, LINES, STARTS, NAMES, REPLIES, ENABLED };
