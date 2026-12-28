'use strict';

const { ok, info, setConfig } = require('../../utils/commandKit');
const { parseSwitch } = require('../../utils/argKit');

module.exports = {
    name: 'antidelrole',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Active ou coupe la protection contre la suppression de rôles',
    usage: '[on/off]',
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles', 'ViewAuditLog'],
    async run(client, message, args) {
        const { state } = parseSwitch(message, args);
        const antiraid = message.guildSettings?.antiraid || {};
        const active = Boolean(antiraid.enabled && antiraid.antirole && antiraid.antirole !== 'off' && antiraid.actions?.antirole?.delete !== false);
        if (state === null) return info(message, 'Suppression de rôles', `Protection **${active ? 'activée' : 'désactivée'}**.`);
        const updates = { 'antiraid.actions.antirole.delete': state };
        if (state) {
            updates['antiraid.enabled'] = true;
            if (!antiraid.antirole || antiraid.antirole === 'off') updates['antiraid.antirole'] = 'on';
        }
        await setConfig(client, message.guild.id, updates);
        return ok(message, `Protection contre la suppression de rôles **${state ? 'activée' : 'désactivée'}**. Limite et sanction : \`+antirole\`.`);
    },
};
