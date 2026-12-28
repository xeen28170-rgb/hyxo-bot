'use strict';

const axios = require('axios');
const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');

const DOMAIN = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const RECENT = 30 * 86_400_000;

module.exports = {
    name: 'ndd',
    category: 'automod',
    description: 'Vérifie un nom de domaine : enregistré ou non, âge et expiration.',
    usage: '<domaine>',
    cooldown: 5,
    async run(client, message, args) {
        const domain = String(args[0] || '').toLowerCase().replace(/^https?:\/\//, '').split(/[/?#:]/)[0].replace(/^www\./, '');
        if (!DOMAIN.test(domain)) return fail(message, 'Nom de domaine invalide. Exemple : `exemple.fr`.');
        try {
            const { data, status } = await axios.get(`https://rdap.org/domain/${domain}`, {
                timeout: 10_000, maxContentLength: 2_000_000, validateStatus: s => s === 200 || s === 404,
            });
            if (status === 404) return info(message, domain, 'Aucun enregistrement trouvé : le domaine semble **libre**, ou son extension ne publie pas ces données.');
            const date = action => data.events?.find(e => e.eventAction === action)?.eventDate;
            const created = date('registration'), expires = date('expiration');
            const registrar = data.entities?.find(e => e.roles?.includes('registrar'))?.vcardArray?.[1]?.find(v => v[0] === 'fn')?.[3];
            const lines = [
                '**État** · enregistré',
                created ? `**Créé** · ${Helpers.discordTimestamp(created, 'D')} (${Helpers.discordTimestamp(created, 'R')})` : null,
                expires ? `**Expire** · ${Helpers.discordTimestamp(expires, 'D')}` : null,
                registrar ? `**Bureau d'enregistrement** · ${registrar}` : null,
                created && Date.now() - new Date(created) < RECENT ? '\n**Attention** : domaine créé il y a moins de 30 jours, c\'est fréquent pour les arnaques.' : null,
            ];
            return info(message, domain, lines.filter(Boolean).join('\n'));
        } catch {
            return fail(message, 'Le service de vérification ne répond pas. Réessaie plus tard.');
        }
    },
};
