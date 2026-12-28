'use strict';

const Helpers = require('../../utils/helpers');
const ServerTools = require('../../services/serverToolsService');
const { fail, info } = require('../../utils/commandKit');


module.exports = {
    name: 'messages',
    category: 'gestion',
    description: 'Affiche le nombre de messages d\'un membre',
    usage: '[membre]',
    async run(client, message, args) {
        const user = args[0] ? await Helpers.resolveUser(client, args[0], message.guild) : message.author;
        if (!user) return fail(message, 'Membre introuvable.');
        return info(message, 'Messages', `<@${user.id}> · **${ServerTools.messageCount(message.guild.id, user.id)}** message(s)`, { footer: 'Compté depuis l\'installation de cette fonction' });
    },
};
