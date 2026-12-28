'use strict';

const Helpers = require('../../utils/helpers');
const { ok, fail, setConfig, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'allowbot',
    category: 'gestion',
    helpCategory: 'security',
    description: 'Autorise un bot à rejoindre malgré l\'antibot',
    usage: '<ID du bot> [off] | list',
    serverOwnerOnly: true,
    async run(client, message, args) {
        const list = message.guildSettings?.config?.allowedBots || [];
        if (!args[0] || args[0].toLowerCase() === 'list') return sendList(message, 'Bots autorisés', list.map(id => `<@${id}> (\`${id}\`)`), { empty: 'Aucun bot autorisé d\'avance.' });
        const id = Helpers.resolveUserId(args[0]);
        if (!id) return fail(message, 'Indique l\'ID du bot.');
        const off = args[1]?.toLowerCase() === 'off';
        await setConfig(client, message.guild.id, { 'config.allowedBots': [...list.filter(x => x !== id), ...(off ? [] : [id])], ...(off ? {} : { 'config.blockedBots': (message.guildSettings?.config?.blockedBots || []).filter(x => x !== id) }) });
        return ok(message, off ? `<@${id}> n'est plus autorisé d'avance.` : `<@${id}> pourra rejoindre sans être expulsé par l'antibot.`);
    },
};
