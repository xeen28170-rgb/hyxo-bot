'use strict';

const { info } = require('../../utils/commandKit');


module.exports = {
    name: 'variables',
    category: 'utility',
    description: 'Affiche les variables utilisables dans les messages du bot',
    usage: '',
    async run(_client, message) {
        return info(message, 'Variables', [
            '**Message de bienvenue**', '`{user}` mention · `{server}` nom du serveur · `{memberCount}` nombre de membres', '',
            '**Boosts**', '`{user}` mention · `{server}` nom du serveur · `{boosts}` nombre de boosts', '',
            '**Prison**', '`{serveur}` · `{membre}` · `{user}` · `{duree}`', '',
            '**Vocaux temporaires**', '`{user}` pseudo du créateur', '',
            '**Giveaways**', '`{winners}` gagnants · `{prize}` lot',
        ].join('\n'));
    },
};
