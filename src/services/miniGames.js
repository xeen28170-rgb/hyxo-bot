'use strict';

/**
 * Mini-jeux de +jeux. Chaque jeu renvoie une manche :
 *   title, text     ce qui est affiché
 *   answers         bonnes réponses acceptées (comparées sans accents, majuscules ni article)
 *   solution        réponse affichée à la fin
 *   image           (option) image jointe, en Buffer
 *   letters         (option) réponse A/B/C/D, un seul essai par membre
 *   target          (option) nombre mystère : le bot répond « plus » ou « moins »
 *   exact           (option) texte à recopier : le copier-coller est refusé
 */

const { COUNTRIES } = require('../config/quizGenerated');
const { THEMES } = require('../config/quizQuestions');
const { FLAG_CODES, ALIASES, WORDS, SENTENCES, OPPOSITES, RIDDLES, PROVERBS, BABIES } = require('../config/jeuxData');

const LETTERS = ['A', 'B', 'C', 'D'];
const ZERO_WIDTH = '\u200B';
// Déjà couverts par un autre mini-jeu.
const SKIPPED_THEMES = new Set(['calcul', 'capitales', 'pays']);
const CULTURE_THEMES = Object.keys(THEMES).filter(key => !SKIPPED_THEMES.has(key));

const int = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = list => list[int(0, list.length - 1)];

function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

const plain = value => String(value ?? '').toLowerCase()
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** « C'est l'Égypte ! » → « egypte » */
function normalize(value) {
    return plain(value)
        .replace(/[^a-z0-9]+/g, ' ').trim()
        .replace(/^(?:c est|ce sont) /, '')
        .replace(/^(?:le|la|les|l|un|une) (?=.)/, '');
}

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);
const withAliases = name => [name, ...(ALIASES[name] || [])];

// ─── Drapeaux ─────────────────────────────────────────────────────
// L'image est jointe au message : un lien ou un emoji donnerait le nom du pays.

const flagCache = new Map();

async function fetchFlag(code) {
    if (flagCache.has(code)) return flagCache.get(code);
    const response = await fetch(`https://flagcdn.com/w320/${code}.png`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`drapeau ${code} : HTTP ${response.status}`);
    const image = Buffer.from(await response.arrayBuffer());
    flagCache.set(code, image);
    return image;
}

// ─── Outils des jeux ──────────────────────────────────────────────

function roman(number) {
    let out = '', rest = number;
    for (const [value, sign] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) {
        while (rest >= value) { out += sign; rest -= value; }
    }
    return out;
}

const shiftLetters = (word, by) => [...word].map(l => String.fromCharCode((l.charCodeAt(0) - 97 + by + 26) % 26 + 97)).join('');
const spaced = text => text.toUpperCase().split('').join(' ');

/** Manche tirée d'une liste [question, réponse, autres réponses…]. */
function fromList(list, title, write) {
    const [question, ...answers] = pick(list);
    return { key: question, title, text: write(question), answers, solution: capitalize(answers[0]) };
}

// ─── Jeux ─────────────────────────────────────────────────────────

const GAMES = {
    async drapeau() {
        const [country, code] = pick(Object.entries(FLAG_CODES));
        return {
            key: country, title: 'Trouve le drapeau', text: 'À quel pays appartient ce drapeau ?',
            answers: withAliases(country), solution: capitalize(country), image: await fetchFlag(code),
        };
    },

    calcul() {
        const [text, result] = pick([
            () => { const a = int(12, 99), b = int(12, 99); return [`${a} + ${b}`, a + b]; },
            () => { const a = int(40, 150), b = int(11, a - 5); return [`${a} − ${b}`, a - b]; },
            () => { const a = int(3, 12), b = int(3, 15); return [`${a} × ${b}`, a * b]; },
            () => { const a = int(3, 12), b = int(3, 12); return [`${a * b} ÷ ${a}`, b]; },
            () => { const a = int(3, 9), b = int(3, 9), c = int(2, 30); return [`${a} × ${b} + ${c}`, a * b + c]; },
        ])();
        return { key: text, title: 'Calcul rapide', text: `Combien font **${text}** ?`, answers: [String(result)], solution: String(result) };
    },

    capitale() {
        const [country, capital] = pick(COUNTRIES);
        return {
            key: country, title: 'Trouve la capitale', text: `Quelle est la capitale de **${country}** ?`,
            answers: withAliases(capital), solution: capital,
        };
    },

    melange() {
        const [word, hint] = pick(WORDS);
        const letters = [...plain(word)];
        let mixed;
        do mixed = shuffle(letters).join(''); while (mixed === letters.join(''));
        return {
            key: word, title: 'Mot mélangé', text: `Remets les lettres dans l'ordre :\n\`${mixed.toUpperCase().split('').join(' ')}\`\nIndice : ${hint}`,
            answers: [word], solution: capitalize(word),
        };
    },

    trous() {
        const [word, hint] = pick(WORDS);
        const letters = [...plain(word)];
        // La première lettre reste visible, la moitié des autres est cachée.
        const hidden = new Set(shuffle(letters.map((_, i) => i).slice(1)).slice(0, Math.ceil(letters.length / 2)));
        return {
            key: word, title: 'Mot à trous', text: `Complète le mot :\n\`${letters.map((l, i) => (hidden.has(i) ? '_' : l.toUpperCase())).join(' ')}\`\nIndice : ${hint}`,
            answers: [word], solution: capitalize(word),
        };
    },

    nombre() {
        const target = int(1, 100);
        return {
            key: String(target), title: 'Nombre mystère', target, answers: [String(target)], solution: String(target),
            text: 'Je pense à un nombre entre **1** et **100**. Propose des nombres : une flèche te dit si c\'est plus haut ou plus bas.',
        };
    },

    suite() {
        const [terms, next] = pick([
            () => { const a = int(1, 20), r = int(3, 12); return [[0, 1, 2, 3].map(i => a + i * r), a + 4 * r]; },
            () => { const r = int(3, 9), a = int(5 * r, 5 * r + 50); return [[0, 1, 2, 3].map(i => a - i * r), a - 4 * r]; },
            () => { const a = int(1, 6), q = int(2, 3); return [[0, 1, 2, 3].map(i => a * q ** i), a * q ** 4]; },
            () => { const a = int(1, 8); return [[0, 1, 2, 3].map(i => (a + i) ** 2), (a + 4) ** 2]; },
        ])();
        return { key: terms.join(), title: 'Suite logique', text: `Quel nombre vient après ?\n**${terms.join(' · ')} · ?**`, answers: [String(next)], solution: String(next) };
    },

    rapidite() {
        const sentence = pick(SENTENCES);
        return {
            key: sentence, title: 'Le plus rapide', exact: true, answers: [sentence], solution: sentence,
            // Caractères invisibles entre les lettres : un copier-coller se repère.
            text: `Recopie cette phrase le plus vite possible (copier-coller refusé) :\n**${[...sentence].join(ZERO_WIDTH)}**`,
        };
    },

    pays() {
        const [country, capital] = pick(COUNTRIES);
        return {
            key: capital, title: 'Trouve le pays', text: `**${capital}** est la capitale de quel pays ?`,
            answers: withAliases(country), solution: capitalize(country),
        };
    },

    envers() {
        const [word] = pick(WORDS);
        return {
            key: word, title: 'Mot à l\'envers', text: `Écris ce mot à l'endroit :\n\`${spaced([...plain(word)].reverse().join(''))}\``,
            answers: [word], solution: capitalize(word),
        };
    },

    voyelles() {
        const [word, hint] = pick(WORDS);
        return {
            key: word, title: 'Voyelles disparues', text: `Les voyelles ont disparu, retrouve le mot :\n\`${spaced(plain(word).replace(/[aeiouy]/g, ''))}\`\nIndice : ${hint}`,
            answers: [word], solution: capitalize(word),
        };
    },

    code() {
        const [word, hint] = pick(WORDS);
        const by = int(1, 3);
        return {
            key: word, title: 'Code secret',
            text: `Chaque lettre a été avancée de **${by}** dans l'alphabet (A devient ${shiftLetters('a', by).toUpperCase()}). Décode le mot :\n\`${spaced(shiftLetters(plain(word), by))}\`\nIndice : ${hint}`,
            answers: [word], solution: capitalize(word),
        };
    },

    intrus() {
        const [group, other] = shuffle([...new Set(WORDS.map(([, hint]) => hint))]);
        const wordsOf = hint => shuffle(WORDS.filter(([, h]) => h === hint).map(([word]) => word));
        const odd = wordsOf(other)[0];
        const choices = shuffle([odd, ...wordsOf(group).slice(0, 3)]);
        const letter = LETTERS[choices.indexOf(odd)];
        return {
            key: odd, title: 'Trouve l\'intrus', letters: true, answers: [letter], solution: `${letter}. ${capitalize(odd)}`,
            text: ['Un mot n\'est pas de la même famille que les autres :', '', ...choices.map((word, i) => `**${LETTERS[i]}.** ${capitalize(word)}`)].join('\n'),
        };
    },

    vraifaux() {
        const [country, capital] = pick(COUNTRIES);
        const real = Math.random() < 0.5;
        const shown = real ? capital : pick(COUNTRIES.filter(([, other]) => other !== capital))[1];
        return {
            key: `${country}:${shown}`, title: 'Vrai ou faux', letters: true, answers: [real ? 'A' : 'B'],
            solution: real ? 'A. Vrai' : `B. Faux, c'est ${capital}`,
            text: `La capitale de **${country}** est **${shown}**.\n\n**A.** Vrai\n**B.** Faux`,
        };
    },

    romain() {
        const value = int(11, 399);
        return { key: String(value), title: 'Chiffres romains', text: `Quel nombre est écrit ici ?\n**${roman(value)}**`, answers: [String(value)], solution: String(value) };
    },

    ordre() {
        const numbers = new Set();
        while (numbers.size < 5) numbers.add(int(1, 199));
        const sorted = [...numbers].sort((a, b) => a - b);
        let mixed;
        do mixed = shuffle(sorted); while (mixed.join() === sorted.join());
        return {
            key: sorted.join(), title: 'Dans l\'ordre', text: `Écris ces nombres du plus petit au plus grand, séparés par un espace :\n**${mixed.join(' · ')}**`,
            answers: [sorted.join(' ')], solution: sorted.join(' '),
        };
    },

    duree() {
        const hours = int(1, 9), minutes = int(1, 11) * 5;
        const total = hours * 60 + minutes;
        return {
            key: String(total), title: 'Conversion', text: `Combien de minutes y a-t-il dans **${hours} h ${String(minutes).padStart(2, '0')}** ?`,
            answers: [String(total), `${total} minutes`, `${total} min`], solution: `${total} minutes`,
        };
    },

    contraire: () => fromList(OPPOSITES, 'Le contraire', word => `Quel est le contraire de **${word}** ?`),
    devinette: () => fromList(RIDDLES, 'Devinette', riddle => `**${riddle}**`),
    proverbe: () => fromList(PROVERBS, 'Termine le proverbe', start => `Trouve le dernier mot :\n**${start}**`),
    petit: () => fromList(BABIES, 'Bébé animal', animal => `Comment s'appelle le petit **${animal}** ?`),

    culture() {
        const theme = THEMES[pick(CULTURE_THEMES)];
        const [question, correct, ...wrong] = pick(theme.questions);
        const choices = shuffle([correct, ...wrong]);
        const letter = LETTERS[choices.indexOf(correct)];
        return {
            key: question, title: `Question · ${theme.label}`, letters: true, answers: [letter], solution: `${letter}. ${correct}`,
            text: [`**${question}**`, '', ...choices.map((choice, i) => `**${LETTERS[i]}.** ${choice}`)].join('\n'),
        };
    },
};

/** Réponse d'un membre : 'win', 'higher', 'lower', 'pasted', 'wrong' (essai compté) ou null (simple message). */
function judge(round, content) {
    const text = String(content || '').trim();
    if (!text) return null;
    if (round.letters) {
        const match = /^([abcd])\s*[).]?$/i.exec(text);
        if (!match) return null;
        return match[1].toUpperCase() === round.answers[0] ? 'win' : 'wrong';
    }
    if (round.exact && text.includes(ZERO_WIDTH)) return 'pasted';
    if (round.target !== undefined) {
        if (!/^\d{1,3}$/.test(text)) return null;
        const value = Number(text);
        if (value === round.target) return 'win';
        return value < round.target ? 'higher' : 'lower';
    }
    const guess = normalize(text);
    return guess && round.answers.some(answer => normalize(answer) === guess) ? 'win' : null;
}

module.exports = { GAMES, GAME_KEYS: Object.keys(GAMES), judge, normalize, pick };
