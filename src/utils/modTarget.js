'use strict';

const Helpers = require('./helpers');
const PermissionsHelper = require('./permissions');
const { fail } = require('./commandKit');

/**
 * Cible d'une commande de modération (membre ou ID d'un utilisateur parti).
 * Répond une erreur et renvoie null si elle est introuvable ou hors de portée de l'auteur.
 */
async function modTarget(client, message, args, { hierarchy = true } = {}) {
    const member = await Helpers.resolveMember(message.guild, args[0]);
    const user = member?.user || await Helpers.resolveUser(client, args[0]);
    if (!user) { await fail(message, 'Membre introuvable. Mentionne-le ou donne son ID.'); return null; }
    if (hierarchy && user.id === message.author.id) { await fail(message, 'Tu ne peux pas te cibler toi-même.'); return null; }
    if (hierarchy && member && !PermissionsHelper.canTarget(message.member, member)) {
        await fail(message, 'Ce membre a un rôle supérieur ou égal au tien.');
        return null;
    }
    return { id: user.id, tag: user.tag || user.username, user, member: member || null };
}

module.exports = { modTarget };
