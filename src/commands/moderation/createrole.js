'use strict';

const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'createrole',
    category: 'moderation',
    description: 'Crée un rôle',
    usage: '<nom> [#couleur] [hoist]',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    cooldown: 3,
    async run(_client, message, args) {
        const color = args.find(a => /^#[0-9a-f]{6}$/i.test(a));
        const hoist = args.at(-1)?.toLowerCase() === 'hoist';
        const name = args.filter((a, i) => a !== color && !(hoist && i === args.length - 1)).join(' ').slice(0, 100);
        if (!name) return fail(message, 'Indique un nom. Exemple : `+createrole VIP #F4B63F hoist`.');
        const role = await message.guild.roles.create({ name, hoist, permissions: [], ...(color ? { colors: { primaryColor: parseInt(color.slice(1), 16) } } : {}), reason: `Par ${message.author.tag}` });
        return ok(message, `Rôle <@&${role.id}> créé, sans aucune permission.`);
    },
};
