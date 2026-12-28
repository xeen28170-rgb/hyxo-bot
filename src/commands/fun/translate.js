'use strict';

const axios = require('axios');
const { fail, info } = require('../../utils/commandKit');

const LANGUAGES = { français: 'fr', francais: 'fr', anglais: 'en', english: 'en', espagnol: 'es', allemand: 'de', italien: 'it', portugais: 'pt', arabe: 'ar', russe: 'ru', japonais: 'ja', chinois: 'zh-CN', coréen: 'ko', coreen: 'ko', turc: 'tr', néerlandais: 'nl', neerlandais: 'nl', polonais: 'pl', ukrainien: 'uk', roumain: 'ro' };

module.exports = {
    name: 'translate',
    aliases: ['traduire'],
    category: 'fun',
    description: 'Traduit un texte',
    usage: '<langue> <texte>',
    cooldown: 5,
    async run(_client, message, args) {
        const wanted = args[0]?.toLowerCase();
        const target = LANGUAGES[wanted] || (/^[a-z]{2}(-[a-z]{2})?$/.test(wanted || '') ? wanted : null);
        const text = args.slice(1).join(' ').trim();
        if (!target || !text) return fail(message, 'Exemple : `+translate anglais Bonjour tout le monde` (ou un code : en, es, de…).');
        if (Buffer.byteLength(text) > 480) return fail(message, 'Texte trop long : 480 caractères maximum.');
        const data = await axios.get('https://api.mymemory.translated.net/get', { params: { q: text, langpair: `Autodetect|${target}` }, timeout: 10_000 }).then(r => r.data).catch(() => null);
        const translated = Number(data?.responseStatus) === 200 && data.responseData?.translatedText;
        if (!translated) return fail(message, 'La traduction ne fonctionne pas pour le moment. Réessaie plus tard.');
        return info(message, `Traduction · ${target}`, String(translated).slice(0, 2000), { footer: 'Traduit par MyMemory' });
    },
};
