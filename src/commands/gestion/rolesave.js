'use strict';

const Helpers = require('../../utils/helpers');
const { keyStore } = require('../../models/KeyStore');
const { ok, fail } = require('../../utils/commandKit');
const { roleProblem, memberProblem } = require('../../utils/argKit');

const saved = keyStore('saved_roles.json');

module.exports = {
    name: 'rolesave',
    category: 'gestion',
    helpCategory: 'server',
    description: 'Sauvegarde ou restaure les rôles d\'un membre',
    usage: '<@membre> [restore]',
    permissions: ['ManageRoles'],
    botPermissions: ['ManageRoles'],
    async run(client, message, args) {
        const restore = args.at(-1)?.toLowerCase() === 'restore';
        const member = await Helpers.resolveMember(message.guild, args.slice(0, restore ? -1 : undefined).join(' '));
        const problem = memberProblem(message, member);
        if (problem) return fail(message, problem);
        const key = `${message.guild.id}:${member.id}`;
        if (!restore) {
            const ids = [...member.roles.cache.keys()].filter(id => id !== message.guild.id && !message.guild.roles.cache.get(id)?.managed);
            saved.set(key, { ids, at: Date.now() });
            return ok(message, `**${ids.length}** rôle(s) de <@${member.id}> sauvegardé(s). Pour les remettre : \`+rolesave @membre restore\`.`);
        }
        const data = saved.get(key);
        if (!data) return fail(message, 'Aucune sauvegarde pour ce membre.');
        const roles = [];
        for (const id of data.ids) {
            const role = message.guild.roles.cache.get(id);
            if (role && !member.roles.cache.has(id) && !await roleProblem(client, message, role)) roles.push(id);
        }
        if (roles.length) await member.roles.add(roles, `Restauration par ${message.author.tag}`);
        return ok(message, `**${roles.length}** rôle(s) remis à <@${member.id}>. Les rôles supprimés ou au-dessus du tien sont ignorés.`);
    },
};
