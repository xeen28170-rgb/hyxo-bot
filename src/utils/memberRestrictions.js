'use strict';

/** +restrict / +unrestrict <@membre> <commande> : retire ou rend une commande à un membre. */

const Helpers = require('./helpers');
const { ok, fail, setConfig } = require('./commandKit');
const { memberProblem } = require('./argKit');
const { findCommand } = require('../services/botControlService');

async function restrictMember(client, message, args, add) {
    if (!message.member.permissions.has('Administrator') && message.guild.ownerId !== message.author.id
        && !message.guildSettings?.owners?.includes(message.author.id)) return fail(message, 'Réservé aux administrateurs.');
    const id = Helpers.resolveUserId(args[0]);
    const command = findCommand(client, args[1]);
    if (id === message.author.id) return fail(message, 'Choisis un autre membre.');
    if (!command) return fail(message, 'Commande introuvable. Exemple : `+restrict @membre love`.');
    const all = message.guildSettings?.config?.restrictions || {};
    const current = all[id] || [];
    if (add) {
        const member = await message.guild.members.fetch(id).catch(() => null);
        const problem = memberProblem(message, member);
        if (problem) return fail(message, problem);
        if (current.includes(command.name)) return fail(message, 'Cette commande lui est déjà interdite.');
    } else if (!current.includes(command.name)) return fail(message, 'Cette commande ne lui est pas interdite.');
    const next = { ...all, [id]: [...current.filter(n => n !== command.name), ...(add ? [command.name] : [])] };
    if (!next[id].length) delete next[id];
    await setConfig(client, message.guild.id, { 'config.restrictions': next });
    return ok(message, `<@${id}> ${add ? 'ne peut plus' : 'peut de nouveau'} utiliser \`${command.name}\`.`);
}

module.exports = { restrictMember };
