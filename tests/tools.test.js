'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Collection } = require('discord.js');
const { parseDate, parseTwoDates } = require('../src/utils/dates');
const Panel = require('../src/utils/securityPanel');
const Automod = require('../src/services/automodService');
const VoiceGuard = require('../src/services/voiceGuardService');
const { paginate } = require('../src/utils/commandKit');

test('dates à l\'heure de Paris, été comme hiver', () => {
    assert.equal(parseDate('25/12/2026 18:30').toISOString(), '2026-12-25T17:30:00.000Z');
    assert.equal(parseDate('14/07/2026 12h').toISOString(), '2026-07-14T10:00:00.000Z');
    assert.equal(parseDate('31/02/2026'), null);
    assert.equal(parseDate('2h', 0).getTime(), 7_200_000);
    const [a, b] = parseTwoDates(['25/12/2026', '26/12/2026', '12:00']);
    assert.equal(b - a, 36 * 3_600_000);
});

test('panneau : menus dans les limites de Discord, noms reconnus', () => {
    for (const page of [undefined, 2]) assert.ok(Panel.SECURITY_MODULES.filter(m => m.page === page).length <= 25);
    assert.equal(Panel.resolveModule('antideco').id, 'antivocdeco');
    assert.equal(Panel.resolveModule('ban').id, 'antiban');
    assert.equal(Panel.resolveModule('inconnu'), null);
});

test('préréglage Standard : n\'active pas la suppression des invitations', () => {
    const updates = Panel.presetUpdates(Panel.PRESETS.standard);
    assert.equal(updates['antiraid.antiban'], 'on');
    assert.equal(updates['antiraid.anticreateinvite'], undefined);
    assert.equal(Panel.presetUpdates(Panel.PRESETS.fortress)['antiraid.antimove'], 'on');
    assert.equal(Panel.presetUpdates(Panel.PRESETS.off)['antiraid.anticreateinvite'], 'off');
});

test('anticaps : majuscules réelles, messages courts ignorés', async () => {
    const check = content => Automod.detectViolation({}, { content, mentions: {}, attachments: new Collection(), embeds: [] }, { automod: { anticaps: { enabled: true, percent: 70 } } });
    assert.equal((await check('ARRETEZ DE CRIER ICI')).reason, 'caps');
    assert.equal(await check('LOL'), null);
    assert.equal(await check('Un message tout à fait normal'), null);
});

test('vocal : blacklist, salon interdit, whitelist', async () => {
    const member = { id: 'u', guild: { ownerId: 'o' }, roles: { cache: new Collection() } };
    const denial = voiceGuard => VoiceGuard.denial({ user: { id: 'bot' } }, member, 'salon', { voiceGuard });
    assert.match(await denial({ blacklist: ['u'] }), /blacklist/);
    assert.match(await denial({ channels: ['salon'] }), /interdit/);
    assert.match(await denial({ antijoin: true, whitelist: [] }), /anti-join/);
    assert.equal(await denial({ antijoin: true, whitelist: ['u'] }), null);
});

test('pagination : rien n\'est perdu', () => {
    const lines = Array.from({ length: 100 }, (_, i) => `ligne ${i}`);
    assert.equal(paginate(lines, 15).join('\n'), lines.join('\n'));
});
