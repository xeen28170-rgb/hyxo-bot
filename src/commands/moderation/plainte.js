'use strict';

const Helpers = require('../../utils/helpers');
const EmbedHelper = require('../../utils/embedBuilder');
const { ok, fail, send } = require('../../utils/commandKit');


module.exports = {
    name: 'plainte',
    category: 'moderation',
    description: 'Dépose une plainte contre un membre auprès du staff',
    usage: '<membre> <raison>',
    cooldown: 15,
    async run(_client, message, args) {
        const channel = message.guild.channels.cache.get(message.guildSettings?.config?.reportChannel);
        if (!channel) return fail(message, 'Les plaintes ne sont pas configurées. Un admin doit faire `+report set #salon`.');
        const member = await Helpers.resolveMember(message.guild, args[0]);
        const reason = args.slice(1).join(' ').trim();
        if (!member || !reason) return fail(message, 'Indique le membre puis la raison.');
        if (member.id === message.author.id) return fail(message, 'Tu ne peux pas porter plainte contre toi-même.');
        await send({ channel }, EmbedHelper.info('Nouvelle plainte', `**Contre** · <@${member.id}> (\`${member.id}\`)\n**Par** · <@${message.author.id}>\n**Salon** · <#${message.channel.id}>\n\n${reason.slice(0, 1500)}`, { timestamp: true }));
        return ok(message, 'Ta plainte a été transmise au staff.');
    },
};
