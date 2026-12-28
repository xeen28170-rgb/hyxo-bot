'use strict';

const SecurityPanel = require('../../utils/securityPanel');
const { usedName, ok, fail, info, setConfig } = require('../../utils/commandKit');

const KINDS = { create: 'création', delete: 'suppression', update: 'modification' };
const WITH_KINDS = new Set(['antichannel', 'antirole', 'antiwebhook', 'antiemote', 'antisticker', 'antisoundboard']);
const WINDOW_UNITS = { s: 1, m: 60, h: 3600 };

/** « 3/10s » avec le nombre ou la durée remplacés. */
function mergeThreshold(current, { count, window }) {
    const match = /^(\d+)(?:\/(.+))?$/.exec(String(current ?? '3/10s'));
    return `${count || match?.[1] || 3}/${window || match?.[2] || '10s'}`;
}

function parseWindow(value) {
    const match = /^(\d+)(s|m|h)?$/i.exec(value || '');
    if (!match) return null;
    const unit = (match[2] || 's').toLowerCase();
    const seconds = Number(match[1]) * WINDOW_UNITS[unit];
    return seconds >= 1 && seconds <= 86_400 ? `${match[1]}${unit}` : null;
}

async function apply(client, message, updates, text) {
    await setConfig(client, message.guild.id, updates);
    SecurityPanel.logChange(message.guild, message.author, text);
    return ok(message, text);
}

/** +antiban on | off | max | limit 5 | window 10s | sanction kick | 3/10s | create off */
async function configure(client, message, m, args) {
    const settings = message.guildSettings;
    const [sub, value] = args.map(a => a.toLowerCase());
    if (['on', 'off', 'max'].includes(sub)) {
        const updates = SecurityPanel.withEnabledFlag(settings, { [m.statePath]: sub });
        const extra = m.softMax && sub === 'max' && !m.alertOnly ? '\nEn MAX, la première action suffit : tes modérateurs aussi seront sanctionnés.' : '';
        return apply(client, message, updates, `${m.label} → **${sub.toUpperCase()}**.${extra}`);
    }
    if (KINDS[sub] && WITH_KINDS.has(m.id) && ['on', 'off'].includes(value)) {
        return apply(client, message, { [`antiraid.actions.${m.id}.${sub}`]: value === 'on' }, `${m.label} · ${KINDS[sub]} : **${value === 'on' ? 'surveillée' : 'ignorée'}**.`);
    }
    if (['limit', 'limite', 'window'].includes(sub) || /^\d+(\/\d+[smh]?)?$/.test(sub)) {
        if (!m.thresholdPath) return fail(message, `${m.label} n'a pas de seuil : la réaction est immédiate.`);
        const direct = /^(\d+)(?:\/(.+))?$/.exec(sub);
        const count = direct ? Number(direct[1]) : sub === 'window' ? null : parseInt(value, 10);
        const window = direct?.[2] ? parseWindow(direct[2]) : sub === 'window' ? parseWindow(value) : null;
        if (sub !== 'window' && !(count >= 1 && count <= 100)) return fail(message, 'La limite doit être entre 1 et 100.');
        if ((sub === 'window' || direct?.[2]) && !window) return fail(message, 'Durée invalide. Exemples : `10s`, `1m`.');
        const threshold = mergeThreshold(SecurityPanel.thresholdOf(settings, m), { count, window });
        return apply(client, message, { [m.thresholdPath]: threshold }, `Seuil de ${m.label} → **${threshold}**.`);
    }
    if (sub === 'sanction' || sub === 'punition') {
        if (m.alertOnly) return fail(message, `${m.label} envoie seulement une alerte.`);
        const choices = SecurityPanel.PUNISHMENTS.map(p => p.value);
        if (!choices.includes(value)) return fail(message, `Sanctions possibles : ${choices.map(c => `\`${c}\``).join(', ')}.`);
        return apply(client, message, { [m.punishmentPath]: value }, `Sanction de ${m.label} → **${value}**.`);
    }
    return fail(message, 'Option inconnue : utilise `on`, `off`, `max`, `limit <nombre>`, `window <durée>` ou `sanction <type>`.');
}

module.exports = {
    name: 'secur',
    aliases: [
        'security', 'securitypanel', 'antiraid', 'panel', 'module', 'sanction', 'punition',
        ...SecurityPanel.SECURITY_MODULES.map(m => m.id).filter(id => id !== 'blrank'), 'antimembres',
    ],
    category: 'automod',
    description: 'Ouvre la console sécurité, ou règle une protection (+antiban on, +antiban limit 3…).',
    usage: '[on/off] | <protection> <on/off/max/limit/window/sanction>',
    // Réservé au propriétaire du serveur, aux owners et aux owners du bot :
    // un simple admin ne doit pas pouvoir se whitelister ou couper les protections.
    serverOwnerOnly: true,
    botPermissions: ['ManageRoles', 'ViewAuditLog'],
    async run(client, message, args) {
        const used = usedName(client, message);
        const settings = message.guildSettings;

        if (used === 'sanction' || used === 'punition') {
            const m = SecurityPanel.resolveModule(args[0]);
            if (m && args[1]) return configure(client, message, m, ['sanction', args[1]]);
            return info(message, 'Sanctions antiraid', SecurityPanel.SECURITY_MODULES.filter(x => !x.alertOnly)
                .map(x => `**${x.label}** · ${SecurityPanel.punishmentOf(settings, x)}`).join('\n'), { footer: '+sanction <protection> <derank/timeout/kick/ban>' });
        }
        if (used === 'module') {
            const state = { enable: 'on', on: 'on', disable: 'off', off: 'off' }[args[0]?.toLowerCase()];
            const m = SecurityPanel.resolveModule(args[1]);
            if (!state || !m) return fail(message, 'Exemple : `+module enable antiban`.');
            return configure(client, message, m, [state]);
        }

        const own = ['secur', 'security', 'securitypanel', 'antiraid', 'panel'].includes(used);
        const m = own ? SecurityPanel.resolveModule(args[0]) : SecurityPanel.resolveModule(used);
        const rest = own && m ? args.slice(1) : args;
        if (m) return rest.length ? configure(client, message, m, rest) : SecurityPanel.open(client, message, m.id);

        const sub = args[0]?.toLowerCase();
        if (sub === 'on' || sub === 'off') {
            const preset = SecurityPanel.PRESETS[sub === 'on' ? 'standard' : 'off'];
            return apply(client, message, SecurityPanel.withEnabledFlag(settings, SecurityPanel.presetUpdates(preset)), preset.notice);
        }
        return SecurityPanel.open(client, message);
    },
};
