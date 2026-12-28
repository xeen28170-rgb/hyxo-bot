'use strict';

const Helpers = require('../../utils/helpers');
const { mapLimit } = require('../../utils/concurrency');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'rolemove',
    aliases: ['bringcc'],
    category: 'vocal',
    description: 'Déplace en vocal les membres d\'un rôle',
    usage: '<rôle> [salon]',
    permissions: ['MoveMembers'],
    botPermissions: ['MoveMembers'],
    cooldown: 5,
    async run(_client, message, args) {
        // « rôle salon » : les deux noms peuvent contenir des espaces, on essaie chaque découpage.
        let role = null, channel = null;
        for (let i = args.length - 1; i > 0 && !channel; i--) {
            const target = Helpers.resolveChannel(message.guild, args.slice(i).join(' '));
            const candidate = Helpers.resolveRole(message.guild, args.slice(0, i).join(' '));
            if (target?.isVoiceBased?.() && candidate) [role, channel] = [candidate, target];
        }
        role ||= Helpers.resolveRole(message.guild, args.join(' '));
        channel ||= message.member.voice.channel;
        if (!role) return fail(message, 'Rôle introuvable.');
        if (!channel) return fail(message, 'Indique un salon vocal, ou rejoins-en un.');
        const members = role.members.filter(m => m.voice.channelId && m.voice.channelId !== channel.id);
        if (!members.size) return fail(message, 'Aucun membre de ce rôle à déplacer.');
        const results = await mapLimit([...members.values()], m => m.voice.setChannel(channel, `Par ${message.author.tag}`), 5);
        const moved = results.filter(r => r.ok).length;
        return ok(message, `**${moved}/${results.length}** membre(s) de ${role.name} déplacé(s) dans <#${channel.id}>.`);
    },
};
