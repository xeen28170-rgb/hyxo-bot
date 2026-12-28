'use strict';

const Helpers = require('../../utils/helpers');
const { fail, sendList } = require('../../utils/commandKit');


module.exports = {
    name: 'norole',
    category: 'utility',
    description: 'Affiche les membres sans un rôle (ou sans aucun rôle)',
    usage: '[rôle]',
    cooldown: 10,
    async run(_client, message, args) {
        const role = args.length ? Helpers.resolveRole(message.guild, args.join(' ')) : null;
        if (args.length && !role) return fail(message, 'Rôle introuvable.');
        await message.guild.members.fetch().catch(() => {});
        const members = message.guild.members.cache.filter(m => !m.user.bot && (role ? !m.roles.cache.has(role.id) : m.roles.cache.size === 1));
        return sendList(message, role ? `Membres sans le rôle ${role.name}` : 'Membres sans aucun rôle', members.map(m => `${m.user.tag} (\`${m.id}\`)`), { empty: 'Aucun membre.' });
    },
};
