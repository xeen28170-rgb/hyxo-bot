'use strict';

const BotControl = require('../../services/botControlService');
const { ok, fail, sendList } = require('../../utils/commandKit');

module.exports = {
    name: 'cmd',
    category: 'owners',
    description: 'Active ou désactive une commande partout',
    usage: '<enable/disable> <commande> | list',
    ownerOnly: true,
    async run(client, message, args) {
        const sub = args[0]?.toLowerCase();
        const disabled = BotControl.state.disabledCommands || [];
        if (!sub || sub === 'list') return sendList(message, 'Commandes désactivées', disabled.map(n => `\`${n}\``), { empty: 'Toutes les commandes sont actives.' });
        const command = BotControl.findCommand(client, args[1]);
        if (!['enable', 'disable', 'on', 'off'].includes(sub) || !command) return fail(message, 'Exemple : `+cmd disable love`.');
        const off = ['disable', 'off'].includes(sub);
        if (off && BotControl.NEVER_DISABLE.has(command.name)) return fail(message, 'Cette commande ne peut pas être désactivée.');
        await BotControl.save({ disabledCommands: [...disabled.filter(n => n !== command.name), ...(off ? [command.name] : [])] });
        BotControl.applyCommands(client);
        return ok(message, `\`${command.name}\` est ${off ? '**désactivée** pour tout le monde, sauf les owners du bot' : '**active**'}.`);
    },
};
