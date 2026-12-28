'use strict';

const Helpers = require('../../utils/helpers');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'find',
    category: 'utility',
    helpCategory: 'vocal',
    description: 'Trouve le salon vocal d\'un membre',
    usage: '<membre>',
    async run(_client, message, args) {
        const member = await Helpers.resolveMember(message.guild, args.join(' '));
        if (!member) return fail(message, 'Membre introuvable.');
        const channel = member.voice.channel;
        // Un salon que l'auteur ne peut pas voir n'est pas révélé.
        if (!channel?.permissionsFor(message.member)?.has('ViewChannel')) return info(message, 'Recherche vocale', `<@${member.id}> n'est dans aucun vocal visible pour toi.`);
        return info(message, 'Recherche vocale', `<@${member.id}> est dans <#${channel.id}> (${channel.members.size} membre(s)).`);
    },
};
