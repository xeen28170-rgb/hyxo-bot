'use strict';

const { helpClient } = require('../../utils/commandAccess');
const { HELP_CATEGORIES, getCommandsForHelpCategory } = require('../../utils/helpEmbeds');
const { info, paginate } = require('../../utils/commandKit');


module.exports = {
    name: 'onepage',
    category: 'utility',
    description: 'Affiche toutes les commandes accessibles, par catégorie',
    usage: '',
    cooldown: 10,
    async run(client, message) {
        const prefix = message.guildSettings?.prefix || client.prefix;
        const filtered = await helpClient(client, message.member, message.guildSettings, message.channelId);
        const blocks = Object.entries(HELP_CATEGORIES).flatMap(([key, category]) => {
            const names = getCommandsForHelpCategory(filtered, key).map(c => `\`${c.name}\``).sort();
            return names.length ? [`**${category.label}** (${names.length})\n${names.join(' ')}`] : [];
        });
        const pages = paginate(blocks, 20, 3500);
        for (const [i, page] of pages.entries()) await info(message, pages.length > 1 ? `Commandes (${i + 1}/${pages.length})` : 'Commandes', page, { footer: `Préfixe ${prefix}` });
    },
};
