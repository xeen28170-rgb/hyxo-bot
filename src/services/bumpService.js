'use strict';

/**
 * Rappel de bump Disboard.
 *
 * Un bot ne peut pas lancer la commande /bump d'un autre bot, et le faire avec un
 * compte utilisateur est interdit par Discord. Le service repère donc les bumps
 * réussis et prévient deux heures plus tard, quand le suivant est possible.
 */

const Logger = require('../utils/logger');
const EmbedHelper = require('../utils/embedBuilder');
const { getGuildSettings } = require('../utils/guildSettings');
const { setConfig } = require('../utils/commandKit');

const DISBOARD_ID = '302050872383242240';
const BUMP_COMMAND = '</bump:947088344167366698>'; // mention cliquable de la commande de Disboard
const COOLDOWN = 2 * 60 * 60 * 1000;

const BumpService = {
    DISBOARD_ID,
    BUMP_COMMAND,
    COOLDOWN,

    /** Bump réussi ? (« Bump done! », « Bump effectué ! »…, ou l'image jointe dans toutes les langues) */
    isSuccess(message) {
        if (message.author?.id !== DISBOARD_ID) return false;
        return (message.embeds || []).some(embed =>
            /bot-command-image-bump/i.test(embed.image?.url || '')
            || /bump (done|effectué)/i.test(embed.description || ''));
    },

    /** Appelé à l'envoi ET à la modification d'un message : Disboard peut remplir sa réponse après coup. */
    async onMessage(client, message, settings) {
        const config = settings?.config?.bump;
        if (!config?.enabled || config.lastMessageId === message.id || !this.isSuccess(message)) return false;
        await setConfig(client, message.guild.id, {
            'config.bump.nextAt': message.createdTimestamp + COOLDOWN,
            'config.bump.lastMessageId': message.id,
        });
        return true;
    },

    async process(client, now = Date.now()) {
        for (const guild of client.guilds.cache.values()) {
            try {
                const settings = await getGuildSettings(client, guild.id, { create: false });
                const config = settings?.config?.bump;
                if (!config?.enabled || !config.nextAt || config.nextAt > now) continue;
                // Effacé avant l'envoi : jamais deux rappels pour le même bump.
                await setConfig(client, guild.id, { 'config.bump.nextAt': null });
                const channel = guild.channels.cache.get(config.channelId);
                if (!channel?.isTextBased?.()) {
                    Logger.warn(`[Bump] Salon de rappel introuvable sur ${guild.name}.`);
                    continue;
                }
                await channel.send({
                    content: config.roleId ? `<@&${config.roleId}>` : undefined,
                    embeds: [EmbedHelper.info('C\'est l\'heure du bump', `Le serveur peut être bump à nouveau sur Disboard : clique sur ${BUMP_COMMAND}.`)],
                    allowedMentions: { parse: [], roles: config.roleId ? [config.roleId] : [] },
                });
            } catch (error) {
                Logger.error(`[Bump] ${guild.id}:`, { message: error.message });
            }
        }
    },
};

module.exports = BumpService;
