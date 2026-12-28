'use strict';

const Helpers = require('../../utils/helpers');
const BotControl = require('../../services/botControlService');
const { ok, fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'cooldown',
    category: 'owners',
    description: 'Change le délai entre deux utilisations d\'une commande',
    usage: '<commande> <durée> | <commande> reset',
    ownerOnly: true,
    async run(client, message, args) {
        const command = BotControl.findCommand(client, args[0]);
        if (!command) return fail(message, 'Commande introuvable.');
        if (!args[1]) return info(message, `Délai de ${command.name}`, `**${command.cooldown || 0}** seconde(s).`);
        const cooldowns = { ...BotControl.state.cooldowns };
        if (args[1].toLowerCase() === 'reset') delete cooldowns[command.name];
        else {
            const seconds = args[1] === '0' ? 0 : Math.floor((Helpers.parseDuration(/^\d+$/.test(args[1]) ? `${args[1]}s` : args[1]) || -1) / 1000);
            if (seconds < 0 || seconds > 86_400) return fail(message, 'Durée invalide (24 heures maximum).');
            cooldowns[command.name] = seconds;
        }
        await BotControl.save({ cooldowns });
        BotControl.applyCommands(client);
        return ok(message, `Délai de \`${command.name}\` : **${command.cooldown || 0}** seconde(s).`);
    },
};
