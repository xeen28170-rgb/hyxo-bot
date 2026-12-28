'use strict';

const EmbedHelper = require('../../utils/embedBuilder');
const { mapLimit } = require('../../utils/concurrency');
const { fail } = require('../../utils/commandKit');

module.exports = {
    name: 'raidcleaner',
    category: 'automod',
    description: 'Supprime tous les salons portant exactement le même nom.',
    usage: '<nom exact>',
    serverOwnerOnly: true,
    botPermissions: ['ManageChannels'],
    async run(client, message, args) {
        const name = args.join(' ').replace(/^#/, '').trim();
        if (!name) return fail(message, 'Indique le nom exact des salons à supprimer.');
        const targets = [...message.guild.channels.cache.filter(c => !c.isThread?.() && c.name === name).values()];
        if (!targets.length) return fail(message, `Aucun salon ne s'appelle exactement **${name}**.`);
        // Le salon de la commande en dernier, pour pouvoir répondre.
        const here = targets.find(c => c.id === message.channel.id);
        const results = await mapLimit(targets.filter(c => c !== here), c => c.delete(`Raidcleaner par ${message.author.tag}`), 4);
        const deleted = results.filter(r => r.ok).length;
        const failed = results.length - deleted;
        const text = `**${deleted}** salon(s) « ${name} » supprimé(s).${failed ? ` **${failed}** échec(s).` : ''}${here ? '\nCe salon porte le même nom : je l\'ai gardé, supprime-le à la main si besoin.' : ''}`;
        return message.channel.send({ embeds: [failed ? EmbedHelper.warning(text) : EmbedHelper.success(text)] });
    },
};
