'use strict';

/** Qui a invité qui : compare le nombre d'utilisations des invitations à chaque arrivée. */

const { PermissionFlagsBits } = require('discord.js');
const { keyStore } = require('../models/KeyStore');
const { withKey } = require('../utils/keyedQueue');
const EmbedHelper = require('../utils/embedBuilder');
const LogDispatcher = require('../utils/logDispatcher');

const store = keyStore('invites.json');
const known = new Map(); // guildId → Map(code → { uses, inviterId, maxUses })

const snapshot = invites => new Map(invites.map(i => [i.code, { uses: i.uses || 0, inviterId: i.inviterId || i.inviter?.id || null, maxUses: i.maxUses || 0 }]));

const Invites = {
    async read(guild) {
        if (!guild.members.me?.permissions.has(PermissionFlagsBits.ManageGuild)) return null;
        const invites = await guild.invites.fetch({ cache: false }).catch(() => null);
        return invites ? snapshot(invites) : null;
    },
    async prime(guild) {
        const now = await this.read(guild);
        if (now) known.set(guild.id, now);
    },
    onCreate(invite) {
        if (!invite.guild) return;
        if (!known.has(invite.guild.id)) known.set(invite.guild.id, new Map());
        known.get(invite.guild.id).set(invite.code, { uses: invite.uses || 0, inviterId: invite.inviterId || invite.inviter?.id || null, maxUses: invite.maxUses || 0 });
    },
    onDelete(invite) {
        const entry = known.get(invite.guild?.id)?.get(invite.code);
        // Gardée un instant : une invitation à usage unique disparaît juste avant l'arrivée du membre.
        if (entry) entry.deletedAt = Date.now();
    },

    async onJoin(member) {
        const { guild } = member;
        const found = await withKey(`invites:${guild.id}`, async () => {
            const before = known.get(guild.id);
            const now = await this.read(guild);
            if (!now) return null;
            known.set(guild.id, now);
            if (!before) return null;
            for (const [code, invite] of now) if (invite.uses > (before.get(code)?.uses || 0)) return { code, by: invite.inviterId };
            const gone = [...before].filter(([code, i]) => !now.has(code) && i.maxUses && i.uses + 1 >= i.maxUses && (!i.deletedAt || Date.now() - i.deletedAt < 15_000));
            return gone.length === 1 ? { code: gone[0][0], by: gone[0][1].inviterId } : null;
        });
        store.set(`${guild.id}:j:${member.id}`, { by: found?.by || null, code: found?.code || null, at: Date.now() });
        await LogDispatcher.send(guild, 'inviteLogs', EmbedHelper.info('Arrivée par invitation', found?.by
            ? `<@${member.id}> a été invité par <@${found.by}> (code \`${found.code}\`), qui a maintenant **${this.count(guild.id, found.by).total}** invitation(s).`
            : `<@${member.id}> a rejoint, invitation inconnue (lien personnalisé, découverte ou permission manquante).`));
    },
    onLeave(member) {
        const key = `${member.guild.id}:j:${member.id}`;
        const data = store.get(key);
        if (data) store.set(key, { ...data, left: true });
    },

    joinOf: (guildId, userId) => store.get(`${guildId}:j:${userId}`),
    joinsBy: (guildId, userId) => store.entries(`${guildId}:j:`).filter(([, d]) => d.by === userId && !d.cleared).map(([key, d]) => ({ ...d, userId: key.split(':')[2] })),
    count(guildId, userId) {
        const joins = this.joinsBy(guildId, userId);
        const left = joins.filter(j => j.left).length;
        const bonus = store.get(`${guildId}:b:${userId}`) || 0;
        return { joins: joins.length, left, bonus, total: Math.max(0, joins.length - left + bonus) };
    },
    addBonus: (guildId, userId, amount) => store.set(`${guildId}:b:${userId}`, (store.get(`${guildId}:b:${userId}`) || 0) + amount),
    /** Remet à zéro un membre, ou tout le serveur sans userId. */
    clear(guildId, userId) {
        for (const [key, data] of store.entries(`${guildId}:j:`)) if (!userId || data.by === userId) store.set(key, { ...data, cleared: true });
        for (const [key] of store.entries(`${guildId}:b:`)) if (!userId || key.endsWith(`:${userId}`)) store.delete(key);
    },
    top(guildId) {
        const ids = new Set(store.entries(`${guildId}:j:`).map(([, d]) => d.by).filter(Boolean));
        for (const [key] of store.entries(`${guildId}:b:`)) ids.add(key.split(':')[2]);
        return [...ids].map(id => ({ id, ...this.count(guildId, id) })).filter(x => x.total > 0).sort((a, b) => b.total - a.total);
    },
};

module.exports = Invites;
