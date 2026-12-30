'use strict';

module.exports = Object.freeze({
    name: 'HYXO',
    footer: 'Hyxo',
    // Préfixe par défaut des commandes (la variable PREFIX du .env peut le changer).
    prefix: '+',
    // Caractère placé au début de chaque réponse du bot (vide = aucun). Pas d'emoji : ils sont retirés des panneaux.
    mark: '»',
    colors: Object.freeze({
        PRIMARY: 0x737B87,
        SUCCESS: 0x55CFA4,
        ERROR: 0xED5265,
        WARNING: 0xE8B85D,
        INFO: 0x737B87,
        MODERATION: 0xED5265,
        ANTIRAID: 0xE8B85D,
        TICKET: 0x55CFA4,
        GIVEAWAY: 0xE8B85D,
        TEMPVOC: 0x55CFA4,
        AUTOMOD: 0xE8B85D,
        NEUTRAL: 0x737B87,
        LOG: 0x737B87,
    }),
});
