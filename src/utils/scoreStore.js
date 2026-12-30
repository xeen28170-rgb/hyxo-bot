'use strict';

// Points par membre et par serveur, gardés dans un fichier de data/ (quiz, jeux…).

const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const ModelRegistry = require('./modelRegistry');
const { writeJson, writeJsonSync } = require('./jsonStore');

const DATA_DIR = path.join(__dirname, '../../data');

const byPoints = (a, b) => b.points - a.points || (a.lastWinAt || 0) - (b.lastWinAt || 0);

function createScoreStore(fileName) {
    const FILE = path.join(DATA_DIR, fileName);
    if (!fsSync.existsSync(DATA_DIR)) fsSync.mkdirSync(DATA_DIR, { recursive: true });

    let store = {};
    let isLoaded = false;
    let saveTimeout = null;

    async function ensureLoaded() {
        if (isLoaded) return;
        let loaded = {};
        try {
            if (fsSync.existsSync(FILE)) loaded = JSON.parse(await fs.readFile(FILE, 'utf8'));
        } catch { loaded = {}; }
        // Deux premiers appels en même temps : le second ne doit pas écraser le premier.
        if (isLoaded) return;
        store = loaded;
        isLoaded = true;
    }

    function scheduleSave() {
        if (saveTimeout) clearTimeout(saveTimeout);
        ModelRegistry.register(FILE, () => writeJsonSync(FILE, store));
        saveTimeout = setTimeout(async () => {
            try {
                await writeJson(FILE, store);
                ModelRegistry.unregister(FILE);
            } catch (e) { console.error(`[Scores] ${fileName} :`, e.message); }
        }, 500);
    }

    const ranking = guildId => Object.values(store).filter(doc => doc.guildId === guildId).sort(byPoints);

    return {
        /** Ajoute un point et renvoie le nouveau total du membre. */
        addPoint: async (guildId, userId) => {
            await ensureLoaded();
            const key = `${guildId}:${userId}`;
            const doc = store[key] || { guildId, userId, points: 0 };
            doc.points++;
            doc.lastWinAt = Date.now();
            store[key] = doc;
            scheduleSave();
            return doc.points;
        },

        /** Classement du serveur, du meilleur au moins bon. */
        top: async (guildId, limit = 10) => {
            await ensureLoaded();
            return ranking(guildId).slice(0, limit);
        },

        rank: async (guildId, userId) => {
            await ensureLoaded();
            const list = ranking(guildId);
            const index = list.findIndex(doc => doc.userId === userId);
            return index === -1 ? null : { position: index + 1, points: list[index].points, total: list.length };
        },

        reset: async (guildId) => {
            await ensureLoaded();
            for (const key of Object.keys(store)) if (store[key].guildId === guildId) delete store[key];
            scheduleSave();
        },
    };
}

module.exports = { createScoreStore };
