'use strict';

const Helpers = require('../../utils/helpers');
const { keyStore } = require('../../models/KeyStore');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'clearlove',
    category: 'gestion',
    helpCategory: 'community',
    description: 'Remet à zéro les loves d\'un membre',
    usage: '[membre]',
    async run(_client, message, args) {
        const member = args[0] ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        if (member.id !== message.author.id && !message.member.permissions.has('ManageGuild')) return fail(message, 'Il faut la permission Gérer le serveur.');
        keyStore('loves.json').delete(`${message.guild.id}:${member.id}`);
        return ok(message, `Loves de <@${member.id}> remis à zéro.`);
    },
};
