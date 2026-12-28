'use strict';

const WelcomeGif = require('../../services/welcomeGifService');
const { ok, fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'welcomegif',
    aliases: ['bienvenuegif', 'gifbienvenue', 'joingif'],
    category: 'config',
    description: 'Ajoute, change ou enlève le GIF du message de bienvenue',
    usage: '<lien ou GIF joint> | on | off | test',
    permissions: ['ManageGuild'],
    cooldown: 3,
    async run(client, message, args) {
        const guildId = message.guild.id;
        const settings = message.guildSettings;
        const sub = args[0]?.toLowerCase();
        const has = WelcomeGif.has(guildId, settings);
        const reminder = settings?.welcome?.enabled && settings.welcome.channel ? '' : '\nLe message de bienvenue est désactivé : active-le avec `+join-settings`.';

        if (!sub && !message.attachments.size) {
            return info(message, 'GIF de bienvenue', `**État** · ${!has ? 'aucun GIF' : WelcomeGif.isOn(guildId, settings) ? 'activé' : 'désactivé'}\n\nAjouter ou changer : \`+welcomegif <lien>\`, ou joins un GIF.\nEnlever : \`+welcomegif off\` · Remettre : \`+welcomegif on\` · Voir : \`+welcomegif test\`${reminder}`);
        }
        if (['off', 'remove', 'enlever', 'del'].includes(sub)) {
            await WelcomeGif.toggle(client, guildId, false);
            return ok(message, 'GIF **enlevé** du message de bienvenue. Pour le remettre : `+welcomegif on`.');
        }
        if (['on', 'test'].includes(sub) && !has) return fail(message, 'Aucun GIF enregistré. Donne un lien, ou joins un GIF à la commande.');
        if (sub === 'on') {
            await WelcomeGif.toggle(client, guildId, true);
            return ok(message, `GIF **remis** dans le message de bienvenue.${reminder}`);
        }
        if (sub === 'test') {
            const shown = { welcome: { gif: { ...settings.welcome.gif, enabled: true } } };
            return message.channel.send({ content: 'Aperçu du GIF de bienvenue :', ...WelcomeGif.payload(guildId, shown), raw: true });
        }
        const problem = await WelcomeGif.saveFrom(client, guildId, message, args[0]);
        return problem ? fail(message, problem) : ok(message, `GIF **ajouté** au message de bienvenue. Regarde le résultat avec \`+welcomegif test\`.${reminder}`);
    },
};
