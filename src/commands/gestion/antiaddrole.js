'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, info, setConfig } = require('../../utils/commandKit');
const { parseSwitch } = require('../../utils/argKit');

module.exports = {
    name: 'antiaddrole',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Protège des rôles : seuls les owners et la whitelist peuvent les donner',
    usage: '[on/off] | [on/off] <@rôle> | list',
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles', 'ViewAuditLog'],
    async run(client, message, args) {
        const { state, rest } = parseSwitch(message, args.filter(a => a.toLowerCase() !== 'list'));
        const { antiaddrole = false, protectedRoles = [] } = message.guildSettings?.config || {};
        if (!rest.length) {
            if (state === null) return info(message, 'Rôles protégés', `**État** · ${antiaddrole ? 'activé' : 'désactivé'}\n${protectedRoles.map(id => `<@&${id}>`).join('\n') || 'Aucun rôle protégé.'}`);
            await setConfig(client, message.guild.id, { 'config.antiaddrole': state });
            return ok(message, `Protection des rôles **${state ? 'activée' : 'désactivée'}**.${state && !protectedRoles.length ? ' Ajoute un rôle avec `+antiaddrole on @rôle`.' : ''}`);
        }
        const role = Helpers.resolveRole(message.guild, rest.join(' '));
        if (!role) return fail(message, 'Rôle introuvable.');
        const add = state ?? !protectedRoles.includes(role.id);
        const next = protectedRoles.filter(id => id !== role.id);
        if (add) next.push(role.id);
        await setConfig(client, message.guild.id, { 'config.protectedRoles': next, ...(add ? { 'config.antiaddrole': true } : {}) });
        return ok(message, add ? `<@&${role.id}> est protégé : s'il est donné sans autorisation, je le retire.` : `<@&${role.id}> n'est plus protégé.`);
    },
};
