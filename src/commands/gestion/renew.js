'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const Helpers = require('../../utils/helpers');

module.exports = {
    name: 'renew',
    category: 'gestion',
    description: 'Supprime et recrée un salon textuel',
    usage: '[#salon]',
    permissions: ['ManageChannels'],
    async run(client, message, args) {
        const channel = args?.[0] ? Helpers.resolveChannel(message.guild, args[0]) : message.channel;
        if (!channel?.clone || !channel.permissionsFor(message.member)?.has('ManageChannels')) return message.channel.send({ embeds: [EmbedHelper.error('Salon introuvable, ou tu ne peux pas le gérer.')] });
        if (message.guildSettings?.config?.noRenewChannels?.includes(channel.id)) return message.channel.send({ embeds: [EmbedHelper.error('Ce salon est protégé : `+norenew #salon off` pour l\'autoriser.')] });
        const position = channel.position;
        
        await message.channel.send({ embeds: [EmbedHelper.info('🔄 Recréation...', 'Le salon va être recréé.')] });
        
        const newChannel = await channel.clone();
        await channel.delete();
        await newChannel.setPosition(position);
        
        const msg = await newChannel.send({ 
            content: `${message.author}`,
            embeds: [EmbedHelper.success('✨ Le salon a été réinitialisé.')] 
        });
        setTimeout(() => msg.delete().catch(() => {}), 5000);
    },
};

