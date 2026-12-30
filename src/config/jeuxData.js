'use strict';

/** Contenu des mini-jeux (+jeux) : drapeaux et mots à trouver. */

// Pays de quizGenerated (COUNTRIES) → code du drapeau. Le Tchad est absent exprès :
// son drapeau est presque identique à celui de la Roumanie.
const FLAG_CODES = {
    'la France': 'fr', 'l\'Allemagne': 'de', 'l\'Espagne': 'es', 'l\'Italie': 'it', 'le Portugal': 'pt', 'la Belgique': 'be',
    'les Pays-Bas': 'nl', 'la Suisse': 'ch', 'l\'Autriche': 'at', 'la Pologne': 'pl', 'la Tchéquie': 'cz', 'la Slovaquie': 'sk',
    'la Hongrie': 'hu', 'la Roumanie': 'ro', 'la Bulgarie': 'bg', 'la Grèce': 'gr', 'la Croatie': 'hr', 'la Serbie': 'rs',
    'la Slovénie': 'si', 'la Bosnie-Herzégovine': 'ba', 'l\'Albanie': 'al', 'la Macédoine du Nord': 'mk', 'le Monténégro': 'me',
    'le Danemark': 'dk', 'la Suède': 'se', 'la Norvège': 'no', 'la Finlande': 'fi', 'l\'Islande': 'is', 'l\'Irlande': 'ie',
    'le Royaume-Uni': 'gb', 'l\'Estonie': 'ee', 'la Lettonie': 'lv', 'la Lituanie': 'lt', 'l\'Ukraine': 'ua', 'la Biélorussie': 'by',
    'la Moldavie': 'md', 'la Russie': 'ru', 'Malte': 'mt', 'Chypre': 'cy', 'l\'Andorre': 'ad', 'la Chine': 'cn', 'le Japon': 'jp',
    'la Corée du Sud': 'kr', 'la Corée du Nord': 'kp', 'l\'Inde': 'in', 'le Pakistan': 'pk', 'le Bangladesh': 'bd', 'le Népal': 'np',
    'la Thaïlande': 'th', 'le Vietnam': 'vn', 'le Cambodge': 'kh', 'le Laos': 'la', 'la Birmanie': 'mm', 'la Malaisie': 'my',
    'les Philippines': 'ph', 'la Mongolie': 'mn', 'l\'Afghanistan': 'af', 'l\'Iran': 'ir', 'l\'Irak': 'iq', 'la Syrie': 'sy',
    'le Liban': 'lb', 'la Jordanie': 'jo', 'l\'Arabie saoudite': 'sa', 'les Émirats arabes unis': 'ae', 'le Qatar': 'qa', 'Oman': 'om',
    'la Turquie': 'tr', 'le Kazakhstan': 'kz', 'l\'Ouzbékistan': 'uz', 'la Géorgie': 'ge', 'l\'Arménie': 'am', 'l\'Azerbaïdjan': 'az',
    'le Maroc': 'ma', 'l\'Algérie': 'dz', 'la Tunisie': 'tn', 'la Libye': 'ly', 'l\'Égypte': 'eg', 'le Sénégal': 'sn', 'le Mali': 'ml',
    'le Niger': 'ne', 'le Burkina Faso': 'bf', 'la Côte d\'Ivoire': 'ci', 'le Ghana': 'gh', 'le Togo': 'tg', 'le Bénin': 'bj',
    'le Nigeria': 'ng', 'le Cameroun': 'cm', 'le Gabon': 'ga', 'le Congo': 'cg', 'la République démocratique du Congo': 'cd',
    'le Soudan': 'sd', 'l\'Éthiopie': 'et', 'le Kenya': 'ke', 'l\'Ouganda': 'ug', 'la Tanzanie': 'tz', 'le Rwanda': 'rw',
    'Madagascar': 'mg', 'l\'Angola': 'ao', 'la Zambie': 'zm', 'le Zimbabwe': 'zw', 'le Mozambique': 'mz', 'la Namibie': 'na',
    'le Botswana': 'bw', 'la Mauritanie': 'mr', 'la Guinée': 'gn', 'la Somalie': 'so', 'les États-Unis': 'us', 'le Canada': 'ca',
    'le Mexique': 'mx', 'Cuba': 'cu', 'Haïti': 'ht', 'la Jamaïque': 'jm', 'le Costa Rica': 'cr', 'le Nicaragua': 'ni',
    'le Honduras': 'hn', 'la République dominicaine': 'do', 'la Colombie': 'co', 'le Venezuela': 've', 'l\'Équateur': 'ec',
    'le Pérou': 'pe', 'le Chili': 'cl', 'l\'Argentine': 'ar', 'l\'Uruguay': 'uy', 'le Paraguay': 'py', 'le Brésil': 'br',
    'l\'Australie': 'au', 'la Nouvelle-Zélande': 'nz', 'les Fidji': 'fj', 'la Papouasie-Nouvelle-Guinée': 'pg',
};

// Autres façons d'écrire un pays ou une capitale, acceptées comme bonnes réponses.
const ALIASES = {
    'les États-Unis': ['usa', 'us', 'états-unis d\'amérique', 'amérique'],
    'le Royaume-Uni': ['uk', 'angleterre', 'grande-bretagne', 'united kingdom'],
    'les Pays-Bas': ['hollande'],
    'la Tchéquie': ['république tchèque'],
    'la Biélorussie': ['bélarus'],
    'la Birmanie': ['myanmar'],
    'la Bosnie-Herzégovine': ['bosnie'],
    'la Macédoine du Nord': ['macédoine'],
    'les Émirats arabes unis': ['émirats', 'eau', 'uae'],
    'l\'Arabie saoudite': ['arabie'],
    'la République démocratique du Congo': ['rdc', 'rd congo', 'congo kinshasa'],
    'le Congo': ['congo brazzaville', 'république du congo'],
    'la République dominicaine': ['rép dom'],
    'la Papouasie-Nouvelle-Guinée': ['papouasie'],
    'la Moldavie': ['moldova'],
    'le Vietnam': ['viêt nam'],
    'les Fidji': ['îles fidji'],
    'l\'Irak': ['iraq'],
    'Kiev': ['kyiv'], 'Pékin': ['beijing'], 'Washington': ['washington dc'], 'New Delhi': ['delhi'],
    'Abou Dabi': ['abu dhabi'], 'Mexico': ['mexico city'], 'Oulan-Bator': ['oulan bator'], 'Santiago': ['santiago du chili'],
    'Hanoï': ['ha noi'], 'Dacca': ['dhaka'], 'Mascate': ['muscat'], 'Andorre-la-Vieille': ['andorre'],
};

// [mot, indice]
const WORDS = [
    ['crocodile', 'Animal'], ['éléphant', 'Animal'], ['papillon', 'Animal'], ['kangourou', 'Animal'], ['écureuil', 'Animal'],
    ['hippopotame', 'Animal'], ['perroquet', 'Animal'], ['grenouille', 'Animal'], ['dauphin', 'Animal'], ['hérisson', 'Animal'],
    ['pingouin', 'Animal'], ['scorpion', 'Animal'], ['coccinelle', 'Animal'], ['autruche', 'Animal'], ['chameau', 'Animal'],
    ['chocolat', 'Nourriture'], ['hamburger', 'Nourriture'], ['spaghetti', 'Nourriture'], ['croissant', 'Nourriture'], ['ananas', 'Nourriture'],
    ['framboise', 'Nourriture'], ['concombre', 'Nourriture'], ['champignon', 'Nourriture'], ['mayonnaise', 'Nourriture'], ['raclette', 'Nourriture'],
    ['pastèque', 'Nourriture'], ['brocoli', 'Nourriture'], ['aubergine', 'Nourriture'], ['cacahuète', 'Nourriture'], ['confiture', 'Nourriture'],
    ['boulanger', 'Métier'], ['pompier', 'Métier'], ['astronaute', 'Métier'], ['architecte', 'Métier'], ['journaliste', 'Métier'],
    ['policier', 'Métier'], ['électricien', 'Métier'], ['pharmacien', 'Métier'], ['agriculteur', 'Métier'], ['dentiste', 'Métier'],
    ['ordinateur', 'Objet'], ['parapluie', 'Objet'], ['téléphone', 'Objet'], ['aspirateur', 'Objet'], ['trottinette', 'Objet'],
    ['fourchette', 'Objet'], ['télévision', 'Objet'], ['calculatrice', 'Objet'], ['bouteille', 'Objet'], ['réfrigérateur', 'Objet'],
    ['chaussure', 'Objet'], ['dictionnaire', 'Objet'], ['manette', 'Objet'], ['casquette', 'Objet'], ['lampadaire', 'Objet'],
    ['football', 'Sport'], ['basketball', 'Sport'], ['natation', 'Sport'], ['équitation', 'Sport'], ['escalade', 'Sport'],
    ['gymnastique', 'Sport'], ['badminton', 'Sport'], ['handball', 'Sport'], ['athlétisme', 'Sport'], ['cyclisme', 'Sport'],
    ['boulangerie', 'Lieu'], ['restaurant', 'Lieu'], ['bibliothèque', 'Lieu'], ['supermarché', 'Lieu'], ['aéroport', 'Lieu'],
    ['pharmacie', 'Lieu'], ['cathédrale', 'Lieu'], ['pyramide', 'Lieu'], ['université', 'Lieu'], ['discothèque', 'Lieu'],
    ['trompette', 'Instrument de musique'], ['accordéon', 'Instrument de musique'], ['saxophone', 'Instrument de musique'],
    ['harmonica', 'Instrument de musique'], ['clarinette', 'Instrument de musique'],
    ['tempête', 'Météo et nature'], ['volcan', 'Météo et nature'], ['tornade', 'Météo et nature'], ['avalanche', 'Météo et nature'],
    ['cascade', 'Météo et nature'],
];

const SENTENCES = [
    'le chat dort sur le canapé', 'demain il va faire très beau', 'je mange une pizza ce soir', 'la lune brille dans la nuit',
    'mon chien adore courir partout', 'il pleut encore ce matin', 'le train part dans dix minutes', 'on se retrouve en vocal après',
    'la musique est un peu trop forte', 'personne ne tape plus vite que moi', 'les vacances arrivent bientôt', 'un café et ça repart',
    'le dernier arrivé paye sa tournée', 'cette partie est pour moi', 'il reste une part de gâteau', 'la plage est juste à côté',
    'mon clavier va bientôt fumer', 'le lapin blanc est en retard', 'je cherche mes clés depuis ce matin', 'encore une petite partie',
];

// [mot, contraires acceptés…]
const OPPOSITES = [
    ['grand', 'petit'], ['chaud', 'froid'], ['jour', 'nuit'], ['rapide', 'lent'], ['riche', 'pauvre'], ['ouvert', 'fermé'],
    ['plein', 'vide'], ['jeune', 'vieux', 'âgé'], ['propre', 'sale'], ['lourd', 'léger'], ['monter', 'descendre'],
    ['gagner', 'perdre'], ['acheter', 'vendre'], ['début', 'fin'], ['guerre', 'paix'], ['amour', 'haine'],
    ['victoire', 'défaite'], ['allumer', 'éteindre'], ['courageux', 'lâche', 'peureux'], ['généreux', 'avare', 'radin', 'égoïste'],
    ['bruyant', 'silencieux', 'calme'], ['facile', 'difficile', 'dur', 'compliqué'], ['entrée', 'sortie'], ['vrai', 'faux'],
    ['toujours', 'jamais'], ['avant', 'après', 'arrière'], ['ami', 'ennemi'], ['construire', 'détruire', 'démolir'],
    ['sec', 'mouillé', 'humide'], ['noir', 'blanc'], ['gauche', 'droite'], ['optimiste', 'pessimiste'],
    ['augmenter', 'diminuer', 'baisser', 'réduire'], ['accepter', 'refuser', 'rejeter'],
];

// [devinette, réponses acceptées…]
const RIDDLES = [
    ['Plus j\'ai de gardiens, moins je suis gardé. Qui suis-je ?', 'un secret'],
    ['J\'ai des dents mais je ne mords jamais. Je sers à se coiffer.', 'un peigne'],
    ['Je monte et je descends sans jamais bouger. Qui suis-je ?', 'un escalier', 'les escaliers'],
    ['Je suis plein de trous et pourtant je retiens l\'eau. Qui suis-je ?', 'une éponge'],
    ['Plus je sèche, plus je suis mouillée. Qui suis-je ?', 'une serviette'],
    ['J\'ai des villes mais pas de maisons, des rivières mais pas d\'eau. Qui suis-je ?', 'une carte', 'carte géographique', 'une mappemonde'],
    ['Je répète tout ce que tu cries en montagne. Qui suis-je ?', 'un écho', 'l\'écho'],
    ['Je te suis partout au soleil et je disparais dans le noir. Qui suis-je ?', 'une ombre', 'l\'ombre', 'mon ombre', 'ton ombre'],
    ['J\'ai des aiguilles mais je ne couds pas. Je donne l\'heure.', 'une horloge', 'une montre', 'une pendule', 'un réveil'],
    ['On me casse avant de m\'utiliser en cuisine. Qui suis-je ?', 'un œuf', 'les œufs'],
    ['J\'ai un chapeau mais pas de tête, un pied mais pas de chaussure. Qui suis-je ?', 'un champignon'],
    ['J\'ai des feuilles mais je ne suis pas un arbre. On me lit.', 'un livre', 'un cahier', 'un journal', 'un magazine'],
    ['Je tombe sans jamais me faire mal et je mouille tout le monde. Qui suis-je ?', 'la pluie'],
    ['Je fais pleurer celui qui me découpe. Qui suis-je ?', 'un oignon'],
    ['Je diminue à chaque fois que tu te laves les mains avec moi. Qui suis-je ?', 'un savon', 'le savon'],
    ['Il t\'appartient, mais les autres s\'en servent plus que toi. Qu\'est-ce que c\'est ?', 'un prénom', 'ton prénom', 'mon prénom', 'un nom', 'ton nom', 'mon nom'],
    ['Je suis grande quand je suis neuve et petite quand je suis vieille. Je brûle.', 'une bougie'],
    ['J\'ai quatre pieds mais je ne marche pas. On mange dessus.', 'une table'],
    ['Je montre ton visage mais je n\'en ai pas. Qui suis-je ?', 'un miroir', 'une glace'],
    ['J\'ai 88 touches mais je n\'ouvre aucune porte. Qui suis-je ?', 'un piano'],
    ['Quel mois a 28 jours les années normales et 29 les années bissextiles ?', 'février'],
    ['J\'ai un cou mais pas de tête, et on me débouche. Qui suis-je ?', 'une bouteille'],
];

// [proverbe à compléter, fin acceptée…]
const PROVERBS = [
    ['Qui vole un œuf vole un …', 'bœuf'], ['Après la pluie, le beau …', 'temps'], ['L\'habit ne fait pas le …', 'moine'],
    ['Mieux vaut tard que …', 'jamais'], ['Petit à petit, l\'oiseau fait son …', 'nid'], ['Pierre qui roule n\'amasse pas …', 'mousse'],
    ['Tel père, tel …', 'fils'], ['Quand le chat n\'est pas là, les souris …', 'dansent'], ['La nuit porte …', 'conseil'],
    ['L\'argent ne fait pas le …', 'bonheur'], ['Qui ne tente rien n\'a …', 'rien'], ['Il n\'y a pas de fumée sans …', 'feu'],
    ['Jamais deux sans …', 'trois'], ['Les murs ont des …', 'oreilles'], ['Loin des yeux, loin du …', 'cœur'],
    ['Chat échaudé craint l\'eau …', 'froide'], ['C\'est en forgeant qu\'on devient …', 'forgeron'],
    ['Qui sème le vent récolte la …', 'tempête'], ['Une hirondelle ne fait pas le …', 'printemps'], ['L\'appétit vient en …', 'mangeant'],
    ['Il ne faut pas vendre la peau de l\'ours avant de l\'avoir …', 'tué'], ['La parole est d\'argent, mais le silence est d\'…', 'or'],
    ['Tous les chemins mènent à …', 'Rome'], ['Un tiens vaut mieux que deux tu l\'…', 'auras'], ['Rira bien qui rira le …', 'dernier'],
];

// [animal, son petit…]
const BABIES = [
    ['de la vache', 'veau'], ['de la jument', 'poulain', 'pouliche'], ['de la brebis', 'agneau', 'agnelle'], ['de la chèvre', 'chevreau', 'cabri', 'chevrette'],
    ['de la truie', 'porcelet', 'cochonnet', 'goret'], ['de la poule', 'poussin'], ['de la cane', 'caneton'], ['de la chatte', 'chaton'],
    ['de la chienne', 'chiot'], ['de la lionne', 'lionceau'], ['de l\'ourse', 'ourson'], ['de la louve', 'louveteau'], ['de la biche', 'faon'],
    ['de la lapine', 'lapereau'], ['de l\'éléphante', 'éléphanteau'], ['de la baleine', 'baleineau'], ['de l\'aigle', 'aiglon'],
    ['de la girafe', 'girafeau', 'girafon'], ['de l\'ânesse', 'ânon'], ['de l\'oie', 'oison'], ['de la renarde', 'renardeau'],
    ['du sanglier', 'marcassin'], ['de la grenouille', 'têtard'], ['de la souris', 'souriceau'],
];

module.exports = { FLAG_CODES, ALIASES, WORDS, SENTENCES, OPPOSITES, RIDDLES, PROVERBS, BABIES };
