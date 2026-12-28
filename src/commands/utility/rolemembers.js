'use strict';

const Helpers = require('../../utils/helpers');
const { fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'rolemembers',
    category: 'utility',
    description: 'Affiche la liste des membres ayant un rôle précis',
    usage: '<rôle>',
    async run(client, message, args) {
        const role = Helpers.resolveRole(message.guild, args.join(' '));
        if (!role) return fail(message, 'Rôle introuvable.');
        return sendList(message, `Membres avec le rôle ${role.name}`, role.members.map(m => `${m.user.tag} (\`${m.id}\`)`), { empty: 'Aucun membre.' });
    },
};
