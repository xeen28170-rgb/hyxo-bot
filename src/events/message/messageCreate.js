'use strict';

const { EmbedBuilder } = require('discord.js');
const CustomCommand = require('../../models/CustomCommand');
const AutomodService = require('../../services/automodService');
const AntiraidService = require('../../services/antiraidService');
const HoneypotService = require('../../services/honeypotService');
const EmbedHelper = require('../../utils/embedBuilder');
const { getGuildSettings } = require('../../utils/guildSettings');
const BlacklistService = require('../../services/blacklistService');
const MessageAutomation = require('../../services/messageAutomationService');
const Logger = require('../../utils/logger');
const QuizService = require('../../services/quizService');
const ServerTools = require('../../services/serverToolsService');
const Extras = require('../../services/serverExtrasService');
const Mail = require('../../services/mailService');
const BumpService = require('../../services/bumpService');
const LogDispatcher = require('../../utils/logDispatcher');
const JeuxService = require('../../services/jeuxService');
const Insultes = require('../../config/insultes');
const PerfMonitor = require('../../utils/performanceMonitor');
const { accessContext, commandAccess } = require('../../utils/commandAccess');
const { context, presentationMessage } = require('../../utils/commandPresentation');

const OWNER_PREFIX = '&';

module.exports = {
    name: 'messageCreate',
    async run(client, message) {
        if (await BlacklistService.isBlocked(message.author.id)) return;

        if (!message.guild) {
            if (!message.author.bot) await handleDM(client, message);
            return;
        }

        const settings = await getGuildSettings(client, message.guild.id);
        message.guildSettings = settings;
        if (message.author.bot) {
            // Avant l'antilink : la réponse de Disboard contient un lien.
            if (await BumpService.onMessage(client, message, settings)) return;
            // Appli lancée par un membre (invitation avec bouton « Rejoindre »…) : antilink.
            if (message.interactionMetadata?.user && await AutomodService.checkAppMessage(client, message, settings)) return;
            await MessageAutomation.onMessage(message, settings);
            return;
        }

        if (HoneypotService.isHoneypot(message, settings) && await HoneypotService.handle(client, message, settings)) return;

        const lang = settings.language || client.defaultLanguage || 'fr';
        message.t = (key, vars) => client.translate(lang, key, vars);

        // Évite même la création d'une Promise sur le chemin courant.
        if (AutomodService.isActive(settings)) {
            const isBlocked = await AutomodService.check(client, message, settings);
            if (isBlocked) return;
        }

        const content = message.content || '';
        const couldTriggerAntiMention = settings.antiraid?.enabled
            && (message.mentions?.everyone || content.includes('@here'));
        if (couldTriggerAntiMention) {
            const antiEveryoneBlocked = await AntiraidService.handleEveryoneMention(client, message, settings);
            if (antiEveryoneBlocked) return;
        }

        if (settings.antiraid?.enabled && await AntiraidService.handleThreadMessage(client, message, settings)) return;

        // Les protections restent bloquantes, pas les réactions décoratives.
        void MessageAutomation.onMessage(message, settings).catch(error => {
            Logger.error('[MessageAutomation]', error.message);
        });
        void Extras.onMessage(message, settings).catch(error => {
            Logger.error('[Extras]', { message: error.message });
        });
        void Mail.onStaffMessage(client, message, settings).catch(error => {
            Logger.error('[Modmail]', { message: error.message });
        });
        void ServerTools.onMessage(message, settings).catch(error => {
            Logger.error('[ServerTools]', { message: error.message });
        });
        // Réponse au quiz (une lettre seule dans le salon du quiz) : rien d'autre à faire.
        if (await QuizService.onMessage(message)) return;
        // Réponse au mini-jeu en cours (+jeux).
        if (await JeuxService.onMessage(message)) return;

        const prefix = settings.prefix || client.prefix;
        // « & » : préfixe réservé aux commandes de type bl / wet (et elles n'acceptent que lui).
        const usedPrefix = content.startsWith(OWNER_PREFIX)
            ? OWNER_PREFIX
            : content.startsWith('=')
                ? '='
                : (content.startsWith(prefix) ? prefix : null);
        if (!usedPrefix) {
            // Répartie si le message insulte le bot.
            await Insultes.onMessage(client, message).catch(error => Logger.warn(`[Insultes] ${error.message}`));
            return;
        }

        const args = content.slice(usedPrefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        const findCommand = name => client.commands.get(name) || client.commands.get(client.aliases.get(name));

        // Commande en deux mots d'abord (« set perm », « ticket manage » → ticket-manage) :
        // sinon « set » ou « ticket » seul passait avant et la commande voulue n'était jamais lancée.
        let command = null;
        if (args.length > 0) {
            const second = args[0].toLowerCase();
            command = findCommand(`${commandName} ${second}`) || findCommand(`${commandName}-${second}`);
            if (command) args.shift();
        }
        if (!command) command = findCommand(commandName);
        // Sans tiret : « joinsettings » → join-settings.
        if (!command) command = findCompactCommand(client, commandName);
        // Commande « & » tapée avec + (ou l'inverse) : ignorée. Un serveur qui a choisi « & »
        // comme préfixe garde l'accès à toutes ses commandes.
        if (command && prefix !== OWNER_PREFIX && (command.prefix === OWNER_PREFIX) !== (usedPrefix === OWNER_PREFIX)) command = null;

        if (command) {
            const typing = setTimeout(() => {
                void message.channel.sendTyping().catch(() => {});
            }, 800);
            typing.unref?.();
            try {
                // Tout ce qui suit (accès, cooldown, confirmation, exécution) est
                // désormais dans le même try/catch : avant ce correctif, une erreur
                // levée par accessContext/commandAccess (ex: permission Discord.js
                // invalide sur une commande) sortait de ce bloc, était avalée en
                // silence par le wrapper d'événements (eventHandler.js), et
                // l'utilisateur ne recevait JAMAIS de réponse ni de message d'erreur.
                const PermissionsHelper = require('../../utils/permissions');
                const isBotOwner = PermissionsHelper.isBotOwner(client, message.author.id);
                const denial = commandAccess(command, await accessContext(client, message.member, settings, message.channelId));
                if (denial) return message.channel.send({ embeds: [EmbedHelper.error(denial)] });

                if (command.cooldown && !isBotOwner) {
                    const remaining = client.cache.checkCooldown(message.author.id, command.name);
                    if (remaining > 0) {
                        return message.channel.send({
                            embeds: [EmbedHelper.error(`⏳ Attendez encore **${(remaining / 1000).toFixed(1)}s** avant de réutiliser \`${usedPrefix}${command.name}\`.`)]
                        }).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
                    }
                    client.cache.setCooldown(message.author.id, command.name, command.cooldown * 1000);
                }

                const replies = [];
                const startedAt = Date.now();
                const wrapped = MessageAutomation.trackReplies(presentationMessage(MessageAutomation.commandMessage(message, command, settings), command), replies);
                try {
                    await context.run({ command, prefix: usedPrefix }, () => command.run(client, wrapped, args));
                } finally {
                    // Commande faite : son message disparaît, les confirmations après 10 s.
                    MessageAutomation.cleanupAfterCommand(message, replies, settings);
                    if (settings.logs?.customLogs) void LogDispatcher.send(message.guild, 'customLogs', EmbedHelper.info('Commande utilisée', `<@${message.author.id}> dans <#${message.channelId}>\n\`${content.replace(/`/g, '').slice(0, 500)}\``), { dedupe: false });
                    PerfMonitor.recordCommand(command.name, message.createdTimestamp, startedAt);
                }
            } catch (error) {
                require('../../utils/logger').error(`Erreur commande ${command.name}:`, { message: error.message, stack: error.stack });
                const errorEmbed = EmbedHelper.error([
                    `Commande: \`${command.name}\``,
                    `Utilisateur: ${message.author} (\`${message.author.id}\`)`,
                    `Salon: ${message.channel}`,
                    `Erreur: \`${String(error.message).slice(0, 500)}\``,
                ].join('\n'));
                await message.channel.send({ content: 'Une erreur est survenue lors de l\'exécution de la commande.' }).catch(() => {});
                await LogDispatcher.errors(message.guild, errorEmbed);
            } finally {
                clearTimeout(typing);
            }
            return;
        }

        if (usedPrefix === OWNER_PREFIX && prefix !== OWNER_PREFIX) return; // « & » ne lance pas les commandes perso
        const custom = await CustomCommand.findOne({ guildId: message.guild.id, name: commandName });
        if (custom) {
            // Mentions jamais autorisées dans la réponse : un owner malveillant (ou un
            // hook compromis) pourrait utiliser l'anti-ghostping pour mentionner @everyone.
            const sendOptions = { allowedMentions: { parse: [] }, raw: true };
            if (custom.embed) {
                try {
                    const embedData = JSON.parse(custom.response);
                    const embed = new EmbedBuilder(embedData);
                    return message.channel.send({ ...sendOptions, embeds: [embed] });
                } catch {
                    return message.channel.send({ ...sendOptions, content: String(custom.response).slice(0, 2000) });
                }
            }
            return message.channel.send({ ...sendOptions, content: String(custom.response).slice(0, 2000) });
        }
    }
};

// Index « nom sans tiret » → commande, recalculé seulement si la liste des commandes change.
let compactIndex = null;
function findCompactCommand(client, name) {
    const compact = name.replace(/-/g, '');
    if (!compact) return null;
    if (!compactIndex || compactIndex.size !== client.commands.size) {
        compactIndex = { size: client.commands.size, map: new Map() };
        for (const command of client.commands.values()) {
            for (const key of [command.name, ...(command.aliases || [])]) {
                const k = key.replace(/[-\s]/g, '');
                if (!compactIndex.map.has(k)) compactIndex.map.set(k, command);
            }
        }
    }
    return compactIndex.map.get(compact) || null;
}

async function handleDM(client, message) {
    if (await Mail.onDM(client, message)) return;
    await message.channel.send('Aucun de tes serveurs n\'a activé la messagerie du staff avec moi.');
}
