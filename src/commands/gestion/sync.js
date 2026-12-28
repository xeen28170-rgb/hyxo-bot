'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'sync',
    category: 'gestion',
    description: 'Synchronise les permissions d\'un salon avec sa catégorie',
    usage: '<salon/catégorie/all> | <#source> <#cible>',
    permissions: ['ManageChannels'],
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        
        if (sub === 'all') {
            const channels = message.guild.channels.cache.filter(c => c.parentId);
            for (const ch of channels.values()) {
                await ch.lockPermissions().catch(() => {});
            }
            return message.channel.send({ embeds: [EmbedHelper.success('Tous les salons ont été synchronisés.')] });
        }

        if (args[1]) {
            const [source, target] = [args[0], args[1]].map(a => Helpers.resolveChannel(message.guild, a));
            const manageable = c => c?.permissionOverwrites && c.permissionsFor(message.member)?.has(['ViewChannel', 'ManageChannels']);
            if (!manageable(source) || !manageable(target)) return message.channel.send({ embeds: [EmbedHelper.error('Indique deux salons que tu peux gérer.')] });
            await target.permissionOverwrites.set([...source.permissionOverwrites.cache.values()], `Copie des permissions par ${message.author.tag}`);
            return message.channel.send({ embeds: [EmbedHelper.success(`Les permissions de <#${source.id}> ont été copiées sur <#${target.id}>.`)] });
        }

        const channel = Helpers.resolveChannel(message.guild, args[0]) || message.channel;
        if (!channel.parentId) return message.channel.send({ embeds: [EmbedHelper.error('Ce salon n\'a pas de catégorie parent.')] });

        await channel.lockPermissions();
        message.channel.send({ embeds: [EmbedHelper.success(`Le salon **${channel.name}** a été synchronisé.`)] });
    },
};

