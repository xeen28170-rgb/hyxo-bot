'use strict';

/** GIF du message de bienvenue : image jointe (gardée par le bot) ou lien. */

const axios = require('axios');
const { keyStore } = require('../models/KeyStore');
const { setConfig } = require('../utils/commandKit');

const store = keyStore('welcome_gifs.json'); // serveur → { name, data (base64) }
const MAX_SIZE = 3_000_000;
const MAX_TOTAL = 8_500_000; // le fichier est sauvegardé sur Discord : 10 Mo maximum
const DISCORD_FILE = /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\/\S+$/i;
const IMAGE_LINK = /^https:\/\/[^\s?#]+\.(gif|png|jpe?g|webp)([?#]\S*)?$/i;

class GifError extends Error {}

/** Les liens de fichiers Discord expirent : le fichier est gardé par le bot. */
async function keepFile(guildId, url, size = 0) {
    const tooBig = () => new GifError('Ce fichier est trop lourd : 3 Mo maximum. Tu peux aussi donner un lien Tenor ou Giphy.');
    if (size > MAX_SIZE) throw tooBig();
    const { data, headers } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15_000, maxContentLength: MAX_SIZE, maxRedirects: 0 })
        .catch(error => { throw error.message?.includes('maxContentLength') ? tooBig() : new GifError('Je n\'arrive pas à télécharger ce fichier. Renvoie-le.'); });
    const extension = /^image\/(gif|png|jpeg|webp)/.exec(headers['content-type'] || '')?.[1];
    if (!extension) throw new GifError('Ce fichier n\'est pas une image. Envoie un GIF, un PNG, un JPG ou un WEBP.');
    const image = Buffer.from(data).toString('base64');
    const others = store.entries().filter(([id]) => id !== guildId).reduce((total, [, f]) => total + f.data.length, 0);
    if (others + image.length > MAX_TOTAL) throw new GifError('Je n\'ai plus de place pour garder des fichiers. Donne plutôt un lien Tenor ou Giphy.');
    store.set(guildId, { name: `bienvenue.${extension}`, data: image });
    return { stored: true, url: null };
}

/** Lien direct vers l'image d'une page Tenor ou Giphy. */
async function directLink(link) {
    let url;
    try { url = new URL(link); } catch { return null; }
    if (url.protocol !== 'https:') return null;
    if (/^(www\.)?giphy\.com$/i.test(url.hostname)) {
        const id = /([A-Za-z0-9]{8,})\/?$/.exec(url.pathname)?.[1];
        return id ? `https://media.giphy.com/media/${id}/giphy.gif` : null;
    }
    if (/^(www\.)?tenor\.com$/i.test(url.hostname)) {
        const page = await axios.get(url.href, { timeout: 10_000, maxContentLength: 5_000_000, maxRedirects: 2, responseType: 'text' }).then(r => String(r.data)).catch(() => '');
        return /https:\/\/media\d*\.tenor\.com\/[^"'\s<>\\]+\.gif/i.exec(page)?.[0] || null;
    }
    return IMAGE_LINK.test(url.href) ? url.href : null;
}

const WelcomeGif = {
    has: (guildId, settings) => Boolean(settings?.welcome?.gif?.url || (settings?.welcome?.gif?.stored && store.get(guildId))),
    isOn(guildId, settings) { return Boolean(settings?.welcome?.gif?.enabled && this.has(guildId, settings)); },

    toggle: (client, guildId, enabled) => setConfig(client, guildId, { 'welcome.gif.enabled': enabled }),

    /** Enregistre le GIF d'un message (fichier joint ou lien) et l'active. @returns null ou le texte de l'erreur */
    async saveFrom(client, guildId, message, text) {
        try {
            const file = message.attachments?.first?.();
            const link = String(text || '').trim().replace(/^<|>$/g, '');
            let gif;
            if (file) gif = await keepFile(guildId, file.url, file.size);
            else if (DISCORD_FILE.test(link)) gif = await keepFile(guildId, link);
            else {
                const url = await directLink(link);
                if (!url) throw new GifError('Joins un GIF au message, ou donne un lien Tenor, Giphy, ou un lien qui finit par .gif.');
                gif = { url, stored: false };
                store.delete(guildId);
            }
            await setConfig(client, guildId, { 'welcome.gif': { enabled: true, ...gif } });
            return null;
        } catch (error) {
            if (error instanceof GifError) return error.message;
            throw error;
        }
    },

    /** Ce qu'il faut ajouter au message envoyé ; vide si le GIF est coupé. */
    payload(guildId, settings) {
        if (!this.isOn(guildId, settings)) return {};
        const { url, stored } = settings.welcome.gif;
        if (!stored) return { embeds: [{ color: 0x8C78FA, image: { url } }] };
        const file = store.get(guildId);
        return { files: [{ attachment: Buffer.from(file.data, 'base64'), name: file.name }] };
    },
};

module.exports = WelcomeGif;
