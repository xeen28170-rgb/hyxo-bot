'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Collection, AuditLogEvent } = require('discord.js');
const Guild = require('../src/models/Guild');
const { levelAllows, hasCustomCommandPermission } = require('../src/utils/commandPermissions');
const { commandAccess } = require('../src/utils/commandAccess');
const { quoted } = require('../src/utils/argKit');
const Bingo = require('../src/services/bingoService');
const Invites = require('../src/services/inviteService');
const RoleTools = require('../src/services/roleToolsService');
const GiveawayService = require('../src/services/giveawayService');
const Mail = require('../src/services/mailService');
const BotControl = require('../src/services/botControlService');

const uid = (() => { let n = Date.now(); return () => `9${n++}`; })();

test('paliers : cumulatifs, sans jamais ouvrir les commandes réservées', () => {
    const ban = { name: 'ban', category: 'moderation', permissions: ['BanMembers'] };
    assert.equal(levelAllows('3', ban), false);
    assert.equal(levelAllows('4', ban), true);
    assert.equal(levelAllows('9', { ...ban, ownerOnly: true }), false);
    assert.equal(levelAllows('9', { ...ban, serverOwnerOnly: true }), false);
    assert.equal(levelAllows('9', { name: 'x', permissions: [] }), false);
    assert.equal(levelAllows('gp', ban), false);
    const member = { id: '1', roles: { cache: new Collection([['r', {}]]) } };
    assert.equal(hasCustomCommandPermission({ config: { permLevels: { 4: ['r'] } } }, member, ban), true);
    assert.equal(hasCustomCommandPermission({ config: { permLevels: { 4: ['autre'] } } }, member, ban), false);
});

test('restrictions et blocages par membre', () => {
    const member = { id: '5', guild: { ownerId: '1' }, permissions: { has: () => true }, roles: { cache: new Collection() } };
    const context = settings => ({ client: {}, member, settings, channelId: 'c', rank: 0 });
    const love = { name: 'love', permissions: [] };
    assert.equal(commandAccess(love, context({}), false), null);
    assert.match(commandAccess(love, context({ config: { restrictions: { 5: ['love'] } } }), false), /accès/);
    assert.match(commandAccess(love, context({ config: { memberBlocks: { love: ['5'] } } }), false), /bloqué/);
    const reserved = { name: 'secur', serverOwnerOnly: true };
    assert.ok(commandAccess(reserved, context({}), false));
    assert.equal(commandAccess(reserved, context({ config: { buyers: ['5'] } }), false), null);
    assert.ok(commandAccess({ name: 'x', ownerOnly: true }, context({ config: { buyers: ['5'] } }), false));
});

test('arguments entre guillemets', () => {
    assert.deepEqual(quoted('"Va voir" Site https://a.fr'), ['Va voir', 'Site', 'https://a.fr']);
});

test('bingo : grille sans doublon et ligne gagnante', () => {
    const grid = Bingo.draw(9);
    assert.equal(new Set(grid).size, 9);
    const game = { players: new Map([['a', [1, 2, 3, 4, 5, 6, 7, 8, 9]], ['b', [11, 12, 13, 14, 15, 16, 17, 18, 19]]]) };
    assert.deepEqual(Bingo.winners(game, [1, 2]), []);
    assert.deepEqual(Bingo.winners(game, [1, 5, 9]), ['a']);
});

test('invitations : l\'inviteur est celui dont le compteur monte', async () => {
    const guildId = uid();
    let list = [{ code: 'a', uses: 1, inviterId: 'alice' }, { code: 'b', uses: 4, inviterId: 'bob' }];
    const guild = { id: guildId, client: {}, members: { me: { permissions: { has: () => true } } }, invites: { fetch: async () => new Collection(list.map(i => [i.code, i])) } };
    guild.client.cache = undefined;
    await Invites.prime(guild);
    list = [{ code: 'a', uses: 1, inviterId: 'alice' }, { code: 'b', uses: 5, inviterId: 'bob' }];
    await Invites.onJoin({ id: 'nouveau', guild }).catch(() => {}); // le log demande un vrai client
    assert.equal(Invites.joinOf(guildId, 'nouveau').by, 'bob');
    assert.equal(Invites.count(guildId, 'bob').total, 1);
    Invites.onLeave({ id: 'nouveau', guild });
    Invites.addBonus(guildId, 'bob', 3);
    assert.deepEqual(Invites.count(guildId, 'bob'), { joins: 1, left: 1, bonus: 3, total: 3 });
    Invites.clear(guildId, 'bob');
    assert.equal(Invites.count(guildId, 'bob').total, 0);
});

test('rôle protégé : retiré si la personne qui le donne n\'est pas de confiance', async () => {
    const removed = [];
    const target = { id: 'cible', roles: { remove: async ids => { removed.push(...ids); } } };
    const client = { user: { id: 'bot' }, guilds: { cache: new Collection() }, cache: { getGuild: () => null, setGuild() {} } };
    const guild = { id: uid(), ownerId: 'chef', client, members: { me: { id: 'bot' }, cache: new Collection(), fetch: async id => (id === 'cible' ? target : { id, guild: null, roles: { cache: new Collection() } }) }, channels: { cache: new Collection() }, roles: { cache: new Collection() } };
    const settings = { owners: ['confiance'], antiraid: { whitelist: [] }, config: { antiaddrole: true, protectedRoles: ['vip'] } };
    const entry = executorId => ({ action: AuditLogEvent.MemberRoleUpdate, executorId, targetId: 'cible', changes: [{ key: '$add', new: [{ id: 'vip' }] }] });
    await RoleTools.onAudit(client, guild, entry('chef'), settings);
    await RoleTools.onAudit(client, guild, entry('confiance'), settings);
    await RoleTools.onAudit(client, guild, entry('bot'), settings);
    assert.deepEqual(removed, []);
    await RoleTools.onAudit(client, guild, entry('inconnu'), settings).catch(() => {});
    assert.deepEqual(removed, ['vip']);
});

test('rôle limité : le dernier arrivé le perd', async () => {
    const removed = [];
    const members = new Collection();
    const role = { id: 'r', members: { size: 3 } };
    const member = { id: 'm', roles: { cache: new Collection([['r', role]]), remove: async id => { removed.push(id); } } };
    member.guild = { memberCount: 0, members: { cache: members }, roles: { cache: new Collection([['r', role]]) } };
    await RoleTools.onRolesAdded(member, ['r'], { config: { roleLimits: { r: 3 } } });
    assert.deepEqual(removed, []);
    await RoleTools.onRolesAdded(member, ['r'], { config: { roleLimits: { r: 2 } } });
    assert.deepEqual(removed, ['r']);
});

test('giveaway : conditions de rôle et d\'ancienneté', async () => {
    const day = 86_400_000;
    const guild = { id: uid(), members: { fetch: async () => ({ roles: { cache: new Collection([['vip', {}]]) }, user: { createdTimestamp: Date.now() - 10 * day }, joinedTimestamp: Date.now() - 2 * day }) } };
    const check = requirements => GiveawayService.meetsRequirements(guild, { requirements }, 'u');
    assert.equal(await check({}), true);
    assert.equal(await check({ role: 'vip', accountAge: 5 * day }), true);
    assert.equal(await check({ role: 'autre' }), false);
    assert.equal(await check({ memberAge: 5 * day }), false);
    assert.equal(await check({ messages: 1 }), false);
});

test('modmail : le message privé ouvre un salon, la réponse du staff revient en privé', async () => {
    const guildId = uid();
    await Guild.getOrCreate(guildId);
    await Guild.updateOne({ guildId }, { 'config.modmailChannel': 'reception' });
    const inChannel = [], inDM = [];
    const channels = new Collection();
    const user = { id: uid(), username: 'bob', send: async payload => { inDM.push(payload.content); } };
    const guild = {
        id: guildId, name: 'Serveur', roles: { cache: new Collection() }, members: { cache: new Collection([[user.id, {}]]), fetch: async () => null },
        channels: { cache: channels, create: async () => { const c = { id: uid(), send: async p => { inChannel.push(p.content); } }; channels.set(c.id, c); return c; } },
    };
    const client = { user: { id: 'bot' }, prefix: '+', guilds: { cache: new Collection([[guildId, guild]]) }, users: { fetch: async () => user } };
    const dm = content => ({ author: user, content, attachments: new Collection(), channel: { send: async () => {} }, react: async () => {} });
    assert.equal(await Mail.onDM(client, dm('au secours')), true);
    assert.equal(await Mail.onDM(client, dm('encore')), true);
    assert.equal(channels.size, 1);
    assert.deepEqual(inChannel.filter(Boolean), ['**bob** : au secours', '**bob** : encore']);
    const staff = content => ({ channelId: channels.firstKey(), content, attachments: new Collection(), author: { username: 'modo' }, guild, channel: { send: async () => {} }, react: async () => {} });
    await Mail.onStaffMessage(client, staff('je regarde'), { prefix: '+' });
    await Mail.onStaffMessage(client, staff('+closemail'), { prefix: '+' });
    assert.deepEqual(inDM, ['**Serveur** · modo : je regarde']);
    const stranger = { ...dm('coucou'), author: { id: uid(), username: 'inconnu' } };
    assert.equal(await Mail.onDM(client, stranger), false);
});

test('commandes désactivées et délais appliqués aux commandes', async () => {
    const commands = new Collection([['love', { name: 'love', cooldown: 3 }], ['ban', { name: 'ban' }]]);
    BotControl.state.disabledCommands = ['love'];
    BotControl.state.cooldowns = { ban: 10 };
    BotControl.applyCommands({ commands });
    assert.equal(commands.get('love').disabled, true);
    assert.equal(commands.get('ban').cooldown, 10);
    BotControl.state.disabledCommands = [];
    BotControl.state.cooldowns = {};
    BotControl.applyCommands({ commands });
    assert.equal(commands.get('love').disabled, false);
    assert.equal(commands.get('ban').cooldown, 0);
});

test('GIF de bienvenue : ajout par lien, retrait, remise', async () => {
    const WelcomeGif = require('../src/services/welcomeGifService');
    const guildId = uid();
    await Guild.getOrCreate(guildId);
    const client = { guildSettings: new Collection(), cache: { invalidateGuild() {} } };
    const settings = () => Guild.findOne({ guildId });
    const message = { attachments: new Collection() };
    assert.match(await WelcomeGif.saveFrom(client, guildId, message, 'https://exemple.fr/page'), /Joins un GIF/);
    assert.match(await WelcomeGif.saveFrom(client, guildId, message, 'http://exemple.fr/a.gif'), /Joins un GIF/);
    assert.deepEqual(WelcomeGif.payload(guildId, await settings()), {});
    assert.equal(await WelcomeGif.saveFrom(client, guildId, message, 'https://giphy.com/gifs/chat-content-3oEjI6SIIHBdRxXI40'), null);
    assert.equal(WelcomeGif.payload(guildId, await settings()).embeds[0].image.url, 'https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif');
    await WelcomeGif.toggle(client, guildId, false);
    assert.deepEqual(WelcomeGif.payload(guildId, await settings()), {});
    await WelcomeGif.toggle(client, guildId, true);
    assert.equal(WelcomeGif.payload(guildId, await settings()).embeds.length, 1);
});
