'use strict';

const { mapLimit } = require('../../utils/concurrency');
const { ok, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'rerank',
    category: 'owners',
    description: 'Nettoie les rangs : retire les rôles supprimés et les comptes disparus',
    usage: '',
    serverOwnerOnly: true,
    cooldown: 60,
    async run(client, message) {
        const settings = message.guildSettings;
        const updates = {};
        let removed = 0;
        const alive = async id => message.guild.roles.cache.has(id) || Boolean(await client.users.fetch(id).catch(error => (error.code === 10013 ? null : true)));
        const clean = async (path, ids) => {
            if (!Array.isArray(ids) || !ids.length) return;
            const checks = await mapLimit(ids, alive, 4);
            const kept = ids.filter((_, i) => !checks[i].ok || checks[i].value); // en cas d'erreur, on garde
            if (kept.length === ids.length) return;
            removed += ids.length - kept.length;
            updates[path] = kept;
        };
        for (const key of ['owners', 'ownerRoles', 'modRoles', 'adminRoles']) await clean(key, settings[key]);
        await clean('antiraid.whitelist', settings.antiraid?.whitelist);
        await clean('config.buyers', settings.config?.buyers);
        for (const [name, ids] of Object.entries(settings.permissions || {})) await clean(`permissions.${name}`, ids);
        for (const [level, ids] of Object.entries(settings.config?.permLevels || {})) await clean(`config.permLevels.${level}`, ids);
        if (removed) await setConfig(client, message.guild.id, updates);
        return ok(message, removed ? `Rangs recalculés : **${removed}** entrée(s) périmée(s) retirée(s).` : 'Tous les rangs sont déjà à jour.');
    },
};
