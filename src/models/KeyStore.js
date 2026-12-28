'use strict';

/** Petit stockage JSON clé → valeur (un fichier dans data/), pour les fonctions simples. */

const fs = require('node:fs');
const path = require('node:path');
const ModelRegistry = require('../utils/modelRegistry');
const { writeJson, writeJsonSync } = require('../utils/jsonStore');

const DATA_DIR = path.join(__dirname, '../../data');
const stores = new Map();

function keyStore(fileName, saveDelay = 1000) {
    if (stores.has(fileName)) return stores.get(fileName);
    const file = path.join(DATA_DIR, fileName);
    let data = null;
    let timer = null;

    const load = () => {
        if (data) return data;
        fs.mkdirSync(DATA_DIR, { recursive: true });
        try {
            data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
        } catch (error) {
            require('../utils/logger').error(`[${fileName}] Lecture impossible:`, { message: error.message });
            // On garde une copie du fichier illisible avant de repartir de zéro.
            try { fs.copyFileSync(file, `${file}.corrompu`); } catch { /* rien à copier */ }
            data = {};
        }
        return data;
    };
    const save = () => {
        if (timer) return; // regroupe les écritures rapprochées sans les repousser sans fin
        ModelRegistry.register(file, () => writeJsonSync(file, data));
        timer = setTimeout(async () => {
            timer = null;
            try {
                await writeJson(file, data);
                if (!timer) ModelRegistry.unregister(file);
            } catch (error) {
                require('../utils/logger').error(`[${fileName}] Sauvegarde impossible:`, { message: error.message });
            }
        }, saveDelay);
        timer.unref?.();
    };

    const store = {
        get: key => (Object.hasOwn(load(), key) ? data[key] : undefined),
        set(key, value) { load()[key] = value; save(); return value; },
        delete(key) { const had = Object.hasOwn(load(), key); delete data[key]; if (had) save(); return had; },
        entries: prefix => Object.entries(load()).filter(([key]) => !prefix || key.startsWith(prefix)),
    };
    stores.set(fileName, store);
    return store;
}

module.exports = { keyStore };
