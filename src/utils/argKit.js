'use strict';

/** Lecture des arguments : interrupteurs, listes de salons, contrôles de rôle et de hiérarchie. */

const Helpers = require('./helpers');
const PermissionsHelper = require('./permissions');
const { canManageRankRole } = require('./privateVoice');
const { ok, setConfig, sendList } = require('./commandKit');

const ON = new Set(['on', 'enable', 'add', 'oui']);
const OFF = new Set(['off', 'disable', 'del', 'remove', 'non']);

/** « +cmd #salon on », « +cmd on #salon » ou « +cmd » : { state: true|false|null, channel, rest }. */
function parseSwitch(message, args) {
    let state = null, channel = null;
    const rest = [];
    for (const arg of args) {
        const word = arg.toLowerCase();
        if (state === null && (ON.has(word) || OFF.has(word))) state = ON.has(word);
        else if (!channel && (channel = Helpers.resolveChannel(message.guild, arg))) continue;
        else rest.push(arg);
    }
    return { state, channel, rest };
}

/** Liste de salons où une fonction est active : on / off / list, ou bascule si rien n'est précisé. */
async function toggleChannel(client, message, args, { key, title, on, off, check }) {
    const list = message.guildSettings?.config?.[key] || [];
    if (args[0]?.toLowerCase() === 'list') return sendList(message, title, list.map(id => `<#${id}>`), { empty: 'Aucun salon.' });
    const { state, channel: found } = parseSwitch(message, args);
    const channel = found || message.channel;
    const enable = state ?? !list.includes(channel.id);
    const problem = enable && check?.(channel);
    if (problem) return require('./commandKit').fail(message, problem);
    const next = list.filter(id => id !== channel.id);
    if (enable) next.push(channel.id);
    await setConfig(client, message.guild.id, { [`config.${key}`]: next });
    return ok(message, `<#${channel.id}> : ${enable ? on : off}`);
}

/** Raison pour laquelle l'auteur (ou le bot) ne peut pas gérer ce rôle, sinon null. */
async function roleProblem(client, message, role) {
    if (!role) return 'Rôle introuvable.';
    if (role.id === message.guild.id) return 'Le rôle @everyone ne peut pas être utilisé ici.';
    if (role.managed) return 'Ce rôle est géré par une intégration.';
    if (!await canManageRankRole(client, message.member, role, message.guildSettings)) return 'Ton rang ne permet pas de gérer ce rôle.';
    if (!PermissionsHelper.canManageRole(message.member, role)) return 'Ce rôle est égal ou supérieur au tien.';
    if (!PermissionsHelper.botCanManageRole(message.guild, role)) return 'Ce rôle est au-dessus du mien : place mon rôle plus haut.';
    return null;
}

function memberProblem(message, member) {
    if (!member) return 'Membre introuvable.';
    if (member.id !== message.author.id && !PermissionsHelper.canTarget(message.member, member)) return 'Ce membre a un rôle égal ou supérieur au tien.';
    return null;
}

/** Bloque / débloque un membre pour une fonction (+blpic, +blreport…). */
async function toggleBlock(client, message, args, kind, label) {
    const { fail } = require('./commandKit');
    const list = message.guildSettings?.config?.memberBlocks?.[kind] || [];
    if (!args[0] || args[0].toLowerCase() === 'list') return sendList(message, `Bloqués · ${label}`, list.map(id => `<@${id}>`), { empty: 'Aucun membre bloqué.' });
    const id = Helpers.resolveUserId(args[0]) || (await Helpers.resolveMember(message.guild, args.join(' ')))?.id;
    if (!id) return fail(message, 'Membre introuvable.');
    const blocked = list.includes(id);
    if (!blocked) {
        const member = await message.guild.members.fetch(id).catch(() => null);
        const problem = member && memberProblem(message, member);
        if (problem) return fail(message, problem);
    }
    await setConfig(client, message.guild.id, { [`config.memberBlocks.${kind}`]: blocked ? list.filter(x => x !== id) : [...list, id] });
    return ok(message, blocked ? `<@${id}> a de nouveau accès : ${label}.` : `<@${id}> est bloqué : ${label}. Retape la commande pour le débloquer.`);
}

/** Découpe « "un texte" label https://… » en respectant les guillemets. */
function quoted(text) {
    return [...String(text).matchAll(/"([^"]+)"|«\s*([^»]+?)\s*»|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);
}

function findEmoji(guild, input) {
    const id = /\d{15,}/.exec(input || '')?.[0];
    const name = String(input || '').replace(/:/g, '');
    return (id && guild.emojis.cache.get(id)) || guild.emojis.cache.find(e => e.name === name) || null;
}

module.exports = { parseSwitch, toggleChannel, roleProblem, memberProblem, toggleBlock, quoted, findEmoji };
