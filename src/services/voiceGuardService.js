'use strict';

/** Contrôle d'entrée en vocal : blacklist vocale, salons interdits (+antijoin), whitelist (+antijoinvoc). */

const AntiraidService = require('./antiraidService');

const VoiceGuard = {
    /** Raison du refus, ou null si le membre peut entrer. Les personnes de confiance passent toujours. */
    async denial(client, member, channelId, settings) {
        const guard = settings?.voiceGuard;
        if (!guard || !channelId) return null;
        let reason = null;
        if (guard.blacklist?.includes(member.id)) reason = 'membre blacklisté du vocal';
        else if (guard.channels?.includes(channelId)) reason = 'salon vocal interdit';
        else if (guard.antijoin && !guard.whitelist?.includes(member.id)
            && !member.roles.cache.some(role => guard.whitelist?.includes(role.id))) reason = 'anti-join vocal actif';
        if (!reason) return null;
        return await AntiraidService.getTrustReason(client, member.guild, settings, member.id, member) ? null : reason;
    },

    /** @returns {Promise<boolean>} true si le membre a été déconnecté */
    async enforce(client, oldState, newState, settings) {
        if (!newState.channelId || oldState.channelId === newState.channelId) return false;
        const member = newState.member;
        const reason = await this.denial(client, member, newState.channelId, settings);
        if (!reason) return false;
        return member.voice.disconnect(`Accès vocal refusé : ${reason}`).then(() => true).catch(() => false);
    },
};

module.exports = VoiceGuard;
