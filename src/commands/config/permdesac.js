'use strict';

const Helpers = require('../../utils/helpers');
const BotControl = require('../../services/botControlService');
const { ok, fail, setConfig } = require('../../utils/commandKit');

module.exports = {
    name: 'permdesac',
    category: 'config',
    description: 'Retire les accès spéciaux d\'une commande',
    usage: '<commande> [@rôle/membre]',
    permissions: ['Administrator'],
    async run(client, message, args) {
        const command = BotControl.findCommand(client, args[0]);
        if (!command) return fail(message, 'Commande introuvable.');
        const current = message.guildSettings?.permissions?.[command.name] || [];
        if (!current.length) return fail(message, `Aucun accès spécial sur \`${command.name}\` : seules les permissions Discord comptent.`);
        const text = args.slice(1).join(' ');
        const target = text ? Helpers.resolveRole(message.guild, text)?.id || Helpers.resolveUserId(text) : null;
        if (text && !current.includes(target)) return fail(message, 'Ce rôle ou ce membre n\'a pas d\'accès spécial à cette commande.');
        await setConfig(client, message.guild.id, { [`permissions.${command.name}`]: target ? current.filter(id => id !== target) : [] });
        return ok(message, target ? `Accès spécial retiré sur \`${command.name}\`.` : `Tous les accès spéciaux de \`${command.name}\` sont retirés.`);
    },
};
