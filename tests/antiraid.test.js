'use strict';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { AuditLogEvent: A, Collection, MessageType, PermissionFlagsBits: P } = require('discord.js');

for (const model of ['AntiraidLog', 'SecurityLog']) require(`../src/models/${model}`).create = async () => ({});
const Service = require('../src/services/antiraidService');

let punished, id = 0;
const realPunish = Service.punish;
beforeEach(() => {
    punished = [];
    Service.punish = async (c, g, userId, s, moduleKey, group, count) => { punished.push({ userId, moduleKey, count }); };
});

const makeClient = () => ({ user: { id: 'bot' }, antiRaidCache: new Map() });
const makeGuild = extra => ({
    id: 'g', name: 'Test', ownerId: 'owner', roles: { cache: new Collection() }, channels: { cache: new Collection() },
    members: { fetch: async userId => ({ id: userId, roles: { cache: new Collection() } }) }, ...extra,
});
const settings = ar => ({ antiraid: { enabled: true, punishments: {}, thresholds: {}, whitelist: [], ...ar } });
const entry = (action, extra = {}) => ({ id: `e${++id}`, action, executorId: 'raider', targetId: 't', changes: [], ...extra });

test('seuil : sanction seulement à la limite', async () => {
    const client = makeClient(), guild = makeGuild(), s = settings({ antiban: 'on', thresholds: { antiban: '3/10s' } });
    for (let i = 0; i < 2; i++) await Service.handleAuditLog(client, guild, entry(A.MemberBanAdd), s);
    assert.equal(punished.length, 0);
    await Service.handleAuditLog(client, guild, entry(A.MemberBanAdd), s);
    assert.deepEqual(punished, [{ userId: 'raider', moduleKey: 'antiban', count: 3 }]);
});

test('MAX sanctionne dès la première action, OFF jamais', async () => {
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberKick), settings({ antikick: 'max' }));
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberKick), settings({ antikick: 'off' }));
    assert.equal(punished.length, 1);
});

test('whitelist respectée, sauf bypass réservé aux owners', async () => {
    const base = { antiban: 'max', whitelist: ['raider'] };
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberBanAdd), settings(base));
    assert.equal(punished.length, 0);
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberBanAdd), settings({ ...base, bypass: { antiban: 'owner' } }));
    assert.equal(punished.length, 1);
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberBanAdd, { executorId: 'owner' }), settings({ ...base, bypass: { antiban: 'owner' } }));
    assert.equal(punished.length, 1);
});

test('emojis : protection dédiée, sinon Anti Update', async () => {
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.EmojiDelete), settings({ antiemote: 'max', antiupdate: 'max' }));
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.EmojiDelete), settings({ antiupdate: 'max' }));
    assert.deepEqual(punished.map(p => p.moduleKey), ['antiemote', 'antiupdate']);
});

test('création ignorée quand elle est coupée', async () => {
    const s = settings({ antirole: 'max', actions: { antirole: { create: false } } });
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.RoleCreate), s);
    assert.equal(punished.length, 0);
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.RoleDelete), s);
    assert.equal(punished.length, 1);
});

test('Anti Admin annule le rôle donné, même seul activé', async () => {
    let removed = 0;
    const role = { id: 'r', name: 'Admin', permissions: { bitfield: P.Administrator } };
    const guild = makeGuild({ roles: { cache: new Collection([['r', role]]) } });
    guild.members.fetch = async userId => ({ id: userId, user: { tag: 'x' }, roles: { cache: new Collection(), remove: async () => { removed++; } } });
    await Service.handleAuditLog(makeClient(), guild, entry(A.MemberRoleUpdate, { changes: [{ key: '$add', new: [{ id: 'r', name: 'Admin' }] }] }), settings({ antiadmin: 'on' }));
    assert.equal(removed, 1);
    assert.equal(punished[0].moduleKey, 'antiadmin');
});

test('timeouts et retraits de rôles vont dans leur protection', async () => {
    const s = settings({ antitimeout: 'max', antidowngrade: 'max', antideco: 'off' });
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberUpdate, { changes: [{ key: 'communication_disabled_until', new: 'date' }] }), s);
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberRoleUpdate, { changes: [{ key: '$remove', new: [{ id: 'r' }] }] }), s);
    // Fin d'un timeout : pas une attaque.
    await Service.handleAuditLog(makeClient(), makeGuild(), entry(A.MemberUpdate, { changes: [{ key: 'communication_disabled_until', old: 'date' }] }), s);
    assert.deepEqual(punished.map(p => p.moduleKey), ['antitimeout', 'antidowngrade']);
});

test('Anti Rapide additionne des actions différentes', async () => {
    const client = makeClient(), guild = makeGuild(), s = settings({ antifast: 'on', thresholds: { antifast: '3/10s' } });
    for (const action of [A.ChannelCreate, A.MemberKick, A.RoleDelete]) await Service.handleAuditLog(client, guild, entry(action), s);
    assert.deepEqual(punished, [{ userId: 'raider', moduleKey: 'antifast', count: 3 }]);
});

test('invitation non autorisée supprimée', async () => {
    const deleted = [];
    const guild = makeGuild({ invites: { delete: async code => { deleted.push(code); } } });
    const invite = () => entry(A.InviteCreate, { changes: [{ key: 'code', new: 'abc' }, { key: 'channel_id', new: 'v' }] });
    await Service.handleAuditLog(makeClient(), guild, invite(), settings({ anticreateinvite: 'on' }));
    await Service.handleAuditLog(makeClient(), guild, { ...invite(), executorId: 'owner' }, settings({ anticreateinvite: 'on' }));
    assert.deepEqual(deleted, ['abc']);
});

test('fils créés en masse : supprimés avec la sanction', async () => {
    const deleted = [];
    const guild = makeGuild();
    for (const t of ['a', 'b']) guild.channels.cache.set(t, { delete: async () => { deleted.push(t); } });
    const client = makeClient(), s = settings({ antithread: 'on', thresholds: { antithread: '2/10s' } });
    for (const t of ['a', 'b']) await Service.handleAuditLog(client, guild, entry(A.ThreadCreate, { targetId: t }), s);
    assert.deepEqual(deleted.sort(), ['a', 'b']);
    assert.equal(punished.length, 1);
});

test('ajouts massifs dans un fil : mentions comptées, hors bots et soi-même', async () => {
    const users = new Collection([['a', { id: 'a' }], ['b', { id: 'b' }], ['raider', { id: 'raider' }], ['c', { id: 'c', bot: true }]]);
    const message = { guild: makeGuild(), author: { id: 'raider' }, member: null, type: MessageType.Default, channel: { isThread: () => true }, mentions: { users }, delete: async () => {} };
    assert.equal(await Service.handleThreadMessage(makeClient(), message, settings({ antimassthread: 'on', thresholds: { antimassthread: '3/10s' } })), false);
    assert.equal(await Service.handleThreadMessage(makeClient(), message, settings({ antimassthread: 'on', thresholds: { antimassthread: '2/10s' } })), true);
});

test('vocal : seul le compteur qui augmente est compté', async () => {
    let count = 40, createdTimestamp = Date.now() - 60_000;
    const guild = makeGuild({ fetchAuditLogs: async () => ({ entries: new Collection([['v', { id: 'v1', executorId: 'raider', createdTimestamp, extra: { count: String(count) } }]]) }) });
    const client = makeClient(), s = settings({ antimove: 'on', thresholds: { antimove: '5/10s' } });
    await Service.checkVoiceAudit(client, guild, s, A.MemberMove); // entrée ancienne : point de départ
    assert.equal(punished.length, 0);
    count = 44;
    await Service.checkVoiceAudit(client, guild, s, A.MemberMove);
    assert.equal(punished.length, 0);
    count = 46;
    await Service.checkVoiceAudit(client, guild, s, A.MemberMove);
    assert.deepEqual(punished, [{ userId: 'raider', moduleKey: 'antimove', count: 6 }]);
});

test('compte trop récent expulsé même sans autre protection', async () => {
    let kicked = 0;
    const member = { id: 'new', guild: makeGuild(), user: { id: 'new', tag: 'new', createdTimestamp: Date.now() - 3_600_000 }, roles: { cache: new Collection() }, kick: async () => { kicked++; } };
    assert.equal(await Service.handleMemberJoin(makeClient(), member, settings({ enabled: false, creationLimit: '7d' })), true);
    assert.equal(await Service.handleMemberJoin(makeClient(), member, settings({ enabled: false, creationLimit: null })), undefined);
    assert.equal(kicked, 1);
});

test('punish retire bien les rôles dangereux', async () => {
    let removed;
    const role = { id: 'r', position: 1, managed: false, permissions: { has: p => p === P.BanMembers } };
    const guild = makeGuild();
    guild.members = { me: { roles: { highest: { position: 5 } } }, fetch: async () => ({ user: { tag: 'x' }, roles: { cache: new Collection([['r', role]]), remove: async r => { removed = r.size; } } }) };
    await realPunish.call(Service, makeClient(), guild, 'raider', settings({}), 'antiban', 'ban', 3);
    assert.equal(removed, 1);
});
