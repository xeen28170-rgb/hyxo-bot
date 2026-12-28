'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');
const { roleProblem } = require('../../utils/argKit');

module.exports = {
    name: 'editrole',
    category: 'moderation',
    description: 'Modifie un réglage d\'un rôle',
    usage: '<@rôle> <nom/couleur/hoist/mention/position> <valeur>',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const role = Helpers.resolveRole(message.guild, args[0]);
        const option = args[1]?.toLowerCase();
        const value = args.slice(2).join(' ').trim();
        const problem = await roleProblem(client, message, role);
        if (problem) return fail(message, problem);
        const bool = ['on', 'oui', 'true'].includes(value.toLowerCase());
        const position = parseInt(value, 10);
        let patch;
        if (['nom', 'name'].includes(option) && value) patch = { name: value.slice(0, 100) };
        else if (['couleur', 'color'].includes(option) && /^#?[0-9a-f]{6}$/i.test(value)) patch = { colors: { primaryColor: parseInt(value.replace('#', ''), 16) } };
        else if (option === 'hoist' && value) patch = { hoist: bool };
        else if (['mention', 'mentionable'].includes(option) && value) patch = { mentionable: bool };
        else if (option === 'position' && position >= 1) {
            const top = message.guild.ownerId === message.author.id ? Infinity : message.member.roles.highest.position;
            if (position >= Math.min(top, message.guild.members.me.roles.highest.position)) return fail(message, 'Cette position est au-dessus de ton rôle ou du mien.');
            patch = { position };
        }
        if (!patch) return fail(message, 'Options : `nom <texte>`, `couleur #8C78FA`, `hoist on/off`, `mention on/off`, `position <nombre>`.');
        await role.edit({ ...patch, reason: `Par ${message.author.tag}` });
        return ok(message, `<@&${role.id}> : **${option}** mis à jour.`);
    },
};
