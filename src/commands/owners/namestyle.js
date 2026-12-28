'use strict';

const { ok, info } = require('../../utils/commandKit');

// Premiers caractères (A, a, 0) de chaque alphabet Unicode.
const STYLES = {
    gras: [0x1D5D4, 0x1D5EE, 0x1D7EC], italique: [0x1D608, 0x1D622, null], script: [0x1D4D0, 0x1D4EA, null],
    double: [0x1D538, 0x1D552, 0x1D7D8], mono: [0x1D670, 0x1D68A, 0x1D7F6], cercle: [0x24B6, 0x24D0, null],
};
// Lettres « double » déjà présentes ailleurs dans Unicode.
const HOLES = { 0x1D53A: 'ℂ', 0x1D53F: 'ℍ', 0x1D545: 'ℕ', 0x1D547: 'ℙ', 0x1D548: 'ℚ', 0x1D549: 'ℝ', 0x1D551: 'ℤ' };
const styled = (text, [upper, lower, digit]) => [...text].map(c => {
    const base = /[A-Z]/.test(c) ? [upper, 65] : /[a-z]/.test(c) ? [lower, 97] : /\d/.test(c) ? [digit, 48] : [null];
    if (!base[0]) return c;
    const code = base[0] + c.charCodeAt(0) - base[1];
    return HOLES[code] || String.fromCodePoint(code);
}).join('');

module.exports = {
    name: 'namestyle',
    category: 'owners',
    description: 'Change le style d\'écriture du pseudo du bot sur ce serveur',
    usage: '<gras/italique/script/double/mono/cercle> | reset',
    serverOwnerOnly: true,
    botPermissions: ['ChangeNickname'],
    cooldown: 10,
    async run(client, message, args) {
        const name = args[0]?.toLowerCase();
        const base = client.user.username;
        if (name === 'reset') {
            await message.guild.members.me.setNickname(null);
            return ok(message, 'Pseudo normal remis.');
        }
        if (!Object.hasOwn(STYLES, name || '')) return info(message, 'Styles du pseudo', `${Object.entries(STYLES).map(([k, s]) => `\`${k}\` · ${styled(base, s)}`).join('\n')}\n\n\`+namestyle reset\` pour revenir au pseudo normal.`);
        await message.guild.members.me.setNickname(styled(base, STYLES[name]).slice(0, 32));
        return ok(message, `Pseudo changé : ${styled(base, STYLES[name])}`);
    },
};
