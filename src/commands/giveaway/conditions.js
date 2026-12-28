'use strict';

const Helpers = require('../../utils/helpers');
const Giveaway = require('../../models/Giveaway');
const GiveawayService = require('../../services/giveawayService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'conditions',
    category: 'giveaway',
    description: 'Règle les conditions pour gagner un giveaway',
    usage: '<ID du message> [role @rôle] [compte 30d] [membre 7d] [messages 50] | <ID> off',
    permissions: ['ManageMessages'],
    async run(client, message, args) {
        const giveaway = await Giveaway.findOne({ messageId: args[0]?.split('/').pop() || '-', guildId: message.guild.id });
        if (!giveaway) return fail(message, 'Giveaway introuvable avec cet ID.');
        if (giveaway.ended) return fail(message, 'Ce giveaway est déjà terminé.');
        const requirements = args[1]?.toLowerCase() === 'off' ? {} : { ...giveaway.requirements };
        for (let i = 1; i < args.length - 1; i += 2) {
            const [option, value] = [args[i].toLowerCase(), args[i + 1]];
            if (['role', 'rôle'].includes(option)) requirements.role = Helpers.resolveRole(message.guild, value)?.id;
            else if (option === 'compte') requirements.accountAge = Helpers.parseDuration(value);
            else if (option === 'membre') requirements.memberAge = Helpers.parseDuration(value);
            else if (option === 'messages') requirements.messages = parseInt(value, 10);
            else return fail(message, 'Conditions : `role @rôle`, `compte 30d`, `membre 7d`, `messages 50`, ou `off`.');
            if (!Object.values(requirements).every(v => v === undefined || v === null || Boolean(v)) || !Object.values(requirements).at(-1)) return fail(message, `Valeur invalide pour **${option}**.`);
        }
        await Giveaway.updateOne({ _id: giveaway._id }, { requirements });
        const post = await message.guild.channels.cache.get(giveaway.channelId)?.messages.fetch(giveaway.messageId).catch(() => null);
        if (post) await GiveawayService.scheduleRefresh(client, post);
        const { role, accountAge, memberAge, messages } = requirements;
        const lines = [role && `Rôle <@&${role}>`, accountAge && `Compte créé depuis ${Helpers.formatDuration(accountAge)}`, memberAge && `Sur le serveur depuis ${Helpers.formatDuration(memberAge)}`, messages && `${messages} message(s) envoyés`].filter(Boolean);
        return info(message, `Conditions · ${giveaway.prize}`, lines.join('\n') || 'Aucune condition : tout le monde peut gagner.');
    },
};
