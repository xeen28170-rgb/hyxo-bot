'use strict';

const Helpers = require('../../utils/helpers');
const { mapLimit } = require('../../utils/concurrency');
const { ok, fail } = require('../../utils/commandKit');


module.exports = {
    name: 'gunban',
    category: 'moderation',
    description: 'Débannit un utilisateur de tous les serveurs du bot',
    usage: '<ID>',
    ownerOnly: true,
    async run(client, message, args) {
        const id = Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Indique un ID valide.');
        const results = await mapLimit([...client.guilds.cache.values()], async guild => {
            if (!await guild.bans.fetch(id).catch(() => null)) return false;
            await guild.members.unban(id, `Déban global par ${message.author.tag}`);
            return true;
        }, 3);
        return ok(message, `<@${id}> débanni de **${results.filter(r => r.value).length}** serveur(s).${results.some(r => !r.ok) ? ` ${results.filter(r => !r.ok).length} échec(s).` : ''}`);
    },
};
