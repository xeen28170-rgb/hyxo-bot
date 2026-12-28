'use strict';

const axios = require('axios');
const { fail, info } = require('../../utils/commandKit');

function describe(code) {
    if (code === 0) return 'Ciel dégagé';
    if (code <= 3) return 'Nuageux';
    if (code <= 48) return 'Brouillard';
    if (code <= 57) return 'Bruine';
    if (code <= 67) return 'Pluie';
    if (code <= 77) return 'Neige';
    if (code <= 82) return 'Averses';
    if (code <= 86) return 'Averses de neige';
    return 'Orage';
}

module.exports = {
    name: 'weather',
    aliases: ['meteo'],
    category: 'utility',
    description: 'Affiche la météo d\'une ville',
    usage: '<ville>',
    cooldown: 5,
    async run(_client, message, args) {
        const city = args.join(' ').trim();
        if (!city) return fail(message, 'Indique une ville.');
        try {
            const { data: geo } = await axios.get('https://geocoding-api.open-meteo.com/v1/search', { params: { name: city, count: 1, language: 'fr' }, timeout: 8000 });
            const place = geo.results?.[0];
            if (!place) return fail(message, 'Ville introuvable.');
            const { data } = await axios.get('https://api.open-meteo.com/v1/forecast', { timeout: 8000, params: {
                latitude: place.latitude, longitude: place.longitude, timezone: 'auto', forecast_days: 1,
                current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
                daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
            } });
            const now = data.current, day = data.daily;
            return info(message, `Météo · ${place.name}${place.country ? `, ${place.country}` : ''}`, [
                `**${describe(now.weather_code)}** · ${Math.round(now.temperature_2m)} °C (ressenti ${Math.round(now.apparent_temperature)} °C)`,
                `**Aujourd'hui** · ${Math.round(day.temperature_2m_min[0])} à ${Math.round(day.temperature_2m_max[0])} °C · pluie ${day.precipitation_probability_max[0] ?? 0} %`,
                `**Vent** · ${Math.round(now.wind_speed_10m)} km/h · **Humidité** · ${now.relative_humidity_2m} %`,
            ].join('\n'), { footer: 'Données : Open-Meteo' });
        } catch {
            return fail(message, 'Le service météo ne répond pas. Réessaie plus tard.');
        }
    },
};
