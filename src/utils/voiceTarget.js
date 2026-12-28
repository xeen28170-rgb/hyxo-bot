'use strict';

const Helpers = require('./helpers');
const PermissionsHelper = require('./permissions');
const { fail } = require('./commandKit');

/** Membre connecté en vocal que l'auteur a le droit de cibler ; sinon répond une erreur et renvoie null. */
async function voiceTarget(message, args) {
    const member = await Helpers.resolveMember(message.guild, args[0]);
    let error = null;
    if (!member) error = 'Membre introuvable.';
    else if (!member.voice.channelId) error = 'Ce membre n\'est pas en vocal.';
    else if (member.id !== message.author.id && !PermissionsHelper.canTarget(message.member, member)) error = 'Ce membre a un rôle supérieur ou égal au tien.';
    if (!error) return member;
    await fail(message, error);
    return null;
}

module.exports = { voiceTarget };
