'use strict';

const BotControl = require('../../services/botControlService');
const EmbedHelper = require('../../utils/embedBuilder');

const NAMED = { violet: '8C78FA', rouge: 'F2475E', bleu: '57A8F2', vert: '3FD39C', rose: 'EE62AE', orange: 'F4903F', jaune: 'F4B63F', noir: '23272A', blanc: 'FFFFFF' };

module.exports = {
    name: 'theme',
    aliases: ['maincolor'],
    category: 'owners',
    ownerOnly: true,
    description: 'Change la couleur principale des embeds du bot (format hex)',
    usage: '<#hex | violet/rouge/bleu/vert/rose/orange/noir/blanc>',
    async run(client, message, args) {
        const hex = NAMED[args[0]?.toLowerCase()] || args[0]?.replace('#', '');
        if (!hex || !/^[0-9A-Fa-f]{6}$/.test(hex)) {
            const current = client.embedColor || 0x5865F2;
            return message.channel.send({ embeds: [EmbedHelper.info('🎨 Thème actuel', `Couleur: \`#${current.toString(16).padStart(6, '0').toUpperCase()}\``, { color: current })] });
        }

        const color = parseInt(hex, 16);
        BotControl.applyColor(client, color);
        await BotControl.save({ color });
        message.channel.send({ embeds: [EmbedHelper.info('🎨 Thème', `Couleur des embeds changée en **#${hex.toUpperCase()}**.`, { color, timestamp: true })] });
    },
};
