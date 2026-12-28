'use strict';

const { info } = require('../../utils/commandKit');

const COLORS = [
    ['Rouge', '#ED4245'], ['Orange', '#E67E22'], ['Jaune', '#FEE75C'], ['Vert', '#57F287'], ['Turquoise', '#1ABC9C'],
    ['Bleu', '#3498DB'], ['Blurple', '#5865F2'], ['Violet', '#9B59B6'], ['Rose', '#EB459E'], ['Blanc', '#FFFFFF'],
    ['Gris', '#99AAB5'], ['Gris foncé', '#2C2F33'], ['Noir', '#000001'],
];

module.exports = {
    name: 'helpcolor',
    category: 'utility',
    description: 'Affiche les couleurs utilisables (nom et code)',
    usage: '',
    async run(_client, message) {
        return info(message, 'Couleurs', [...COLORS.map(([name, hex]) => `**${name}** · \`${hex}\``), '', 'Tu peux aussi donner n\'importe quel code au format `#RRGGBB`.'].join('\n'));
    },
};
