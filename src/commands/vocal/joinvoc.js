'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'joinvoc',
    category: 'vocal',
    description: 'Fait rejoindre un salon vocal au bot',
    usage: '[salon | off]',
    permissions: ['MoveMembers'],
    cooldown: 5,
    async run(_client, message, args) {
        if (args[0]?.toLowerCase() === 'off') {
            message.guild.shard.send({ op: 4, d: { guild_id: message.guild.id, channel_id: null, self_mute: true, self_deaf: true } });
            return ok(message, 'J\'ai quitté le vocal.');
        }
        const channel = args[0] ? Helpers.resolveChannel(message.guild, args.join(' ')) : message.member.voice.channel;
        if (!channel?.isVoiceBased?.()) return fail(message, 'Indique un salon vocal, ou rejoins-en un.');
        if (!channel.permissionsFor(message.guild.members.me)?.has(['ViewChannel', 'Connect'])) return fail(message, 'Je n\'ai pas accès à ce salon.');
        // Présence simple, sans son : une demande de connexion à la passerelle suffit.
        message.guild.shard.send({ op: 4, d: { guild_id: message.guild.id, channel_id: channel.id, self_mute: true, self_deaf: true } });
        return ok(message, `Je rejoins <#${channel.id}>. \`+joinvoc off\` pour me faire partir.`);
    },
};
