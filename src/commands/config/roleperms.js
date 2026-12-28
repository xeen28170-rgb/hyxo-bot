'use strict';

const Helpers = require('../../utils/helpers');
const BotControl = require('../../services/botControlService');
const { LEVEL_KEYS, levelAllows } = require('../../utils/commandPermissions');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'roleperms',
    category: 'config',
    description: 'Affiche et règle les commandes autorisées pour un rôle',
    usage: '<@rôle> [add/remove] [commande]',
    permissions: ['Administrator'],
    async run(client, message, args) {
        const role = Helpers.resolveRole(message.guild, args[0]);
        if (!role) return fail(message, 'Indique un rôle.');
        const settings = message.guildSettings;
        const sub = args[1]?.toLowerCase();
        if (sub) {
            const command = BotControl.findCommand(client, args[2]);
            if (!['add', 'remove', 'del'].includes(sub) || !command) return fail(message, 'Exemple : `+roleperms @Modo add ban`.');
            if (command.ownerOnly || command.serverOwnerOnly) return fail(message, 'Cette commande est réservée aux owners.');
            const ids = (settings.permissions?.[command.name] || []).filter(id => id !== role.id);
            if (sub === 'add') ids.push(role.id);
            await setConfig(client, message.guild.id, { [`permissions.${command.name}`]: ids });
            return ok(message, `<@&${role.id}> ${sub === 'add' ? 'peut maintenant' : 'n\'a plus l\'autorisation d\''}${sub === 'add' ? ' ' : ''}utiliser \`${command.name}\`.`);
        }
        const direct = Object.entries(settings.permissions || {}).filter(([, ids]) => ids?.includes?.(role.id)).map(([name]) => `\`${name}\``);
        const levels = LEVEL_KEYS.filter(k => settings.config?.permLevels?.[k]?.includes(role.id));
        const viaLevels = [...client.commands.values()].filter(c => levels.some(l => levelAllows(l, c))).map(c => `\`${c.name}\``);
        return info(message, `Commandes de ${role.name}`, [
            `**Autorisées une par une** · ${direct.join(', ') || 'aucune'}`,
            `**Palier** · ${levels.join(', ') || 'aucun'}`,
            viaLevels.length ? `**Grâce au palier** · ${viaLevels.join(', ')}` : null,
        ].filter(Boolean).join('\n\n').slice(0, 3800));
    },
};
