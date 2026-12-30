'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PermissionsBitField } = require('discord.js');
const { COUNTRIES } = require('../src/config/quizGenerated');
const { FLAG_CODES } = require('../src/config/jeuxData');
const { GAMES, GAME_KEYS, judge, normalize } = require('../src/services/miniGames');

// Aucun accès réseau ni écriture dans data/ pendant les tests.
let flagsDown = false;
global.fetch = async () => {
    if (flagsDown) throw new Error('hors ligne');
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
};
const JeuxScore = require('../src/models/JeuxScore');
const points = new Map();
JeuxScore.addPoint = async (g, u) => { points.set(u, (points.get(u) || 0) + 1); return points.get(u); };
const Guild = require('../src/models/Guild');
const store = { quiz: {}, jeux: {} };
Guild.getOrCreate = async () => structuredClone(store);
Guild.findOne = async () => structuredClone(store);
Guild.updateOne = async (_, updates) => {
    for (const [path, value] of Object.entries(updates)) { const [a, b] = path.split('.'); store[a][b] = value; }
};
const Jeux = require('../src/services/jeuxService');
const command = require('../src/commands/config/jeux');

function world() {
    const sent = [];
    const channel = {
        id: '10', type: 0, isTextBased: () => true, permissionsFor: () => new PermissionsBitField(8n), toString: () => '<#10>',
        send: async payload => { sent.push(payload); return payload; },
    };
    const role = { id: '20', name: 'Jeux', mentionable: true, toString: () => '<@&20>' };
    const guild = {
        id: '1', channels: { cache: new Map([['10', channel]]) }, roles: { cache: new Map([['20', role]]) },
        members: { me: { permissions: new PermissionsBitField(8n) } },
    };
    const client = { guilds: { cache: new Map([['1', guild]]) } };
    const say = (content, user = 'u1', admin = true) => ({
        guild, channel, channelId: '10', content, reactions: [], react(e) { this.reactions.push(e); return Promise.resolve(); },
        author: { id: user, toString: () => `<@${user}>` }, member: { permissions: new PermissionsBitField(admin ? 8n : 0n) },
    });
    return { sent, channel, guild, client, say, run: (text, admin) => command.run(client, say(text, 'u1', admin), text.split(' ').filter(Boolean)) };
}
const body = payload => payload.embeds[0].toJSON();

test('chaque drapeau correspond à un pays connu, sans doublon', () => {
    const names = COUNTRIES.map(([name]) => name);
    for (const name of Object.keys(FLAG_CODES)) assert.ok(names.includes(name), name);
    assert.deepEqual(names.filter(name => !FLAG_CODES[name]), ['le Tchad']);
    assert.equal(new Set(Object.values(FLAG_CODES)).size, Object.keys(FLAG_CODES).length);
});

test('réponses tolérantes : accents, majuscules, articles', () => {
    assert.equal(normalize('C\'est L\'ÉGYPTE !'), 'egypte');
    const round = { answers: ['les États-Unis', 'usa'] };
    for (const text of ['etats unis', 'Les États-Unis', 'USA']) assert.equal(judge(round, text), 'win');
    assert.equal(judge(round, 'canada'), null);
});

test('chaque mini-jeu produit 300 manches valides et gagnables', async () => {
    for (const key of GAME_KEYS) {
        for (let i = 0; i < 300; i++) {
            const round = await GAMES[key]();
            assert.ok(round.title && round.text && round.key && round.solution, key);
            assert.ok(!/undefined|NaN/.test(round.text + round.solution), `${key} ${round.text}`);
            for (const answer of round.answers) assert.equal(judge(round, answer), 'win', `${key} ${answer}`);
            if (['calcul', 'suite'].includes(key)) assert.ok(Number(round.answers[0]) > 0, round.text);
            if (key === 'calcul') {
                const js = /\*\*(.+)\*\*/.exec(round.text)[1].replace('−', '-').replace('×', '*').replace('÷', '/');
                assert.equal(Function(`return ${js}`)(), Number(round.answers[0]), js);
            }
        }
    }
});

test('nombre mystère et copier-coller', async () => {
    const number = { target: 50, answers: ['50'] };
    assert.deepEqual(['20', '80', '50', 'salut'].map(t => judge(number, t)), ['higher', 'lower', 'win', null]);
    const speed = await GAMES.rapidite();
    assert.equal(judge(speed, /\*\*(.+)\*\*/.exec(speed.text)[1]), 'pasted');
});

test('parcours complet : salon, rôle, on, réponse, off', async () => {
    const w = world();
    await w.run('on');
    assert.match(body(w.sent.at(-1)).description, /salon/);
    await w.run('salon <#10>');
    await w.run('role <@&20>');
    await w.run('temps 5');
    assert.deepEqual({ ...store.jeux }, { channel: '10', role: '20', interval: 5 });
    w.sent.length = 0;
    await w.run('on');
    assert.equal(store.jeux.enabled, true);
    assert.equal(w.sent[0].content, '<@&20>');
    assert.deepEqual(w.sent[0].allowedMentions, { parse: [], roles: ['20'] });

    const round = Jeux.peek('1');
    // Deux bonnes réponses au même moment : un seul gagnant.
    const wins = await Promise.all([Jeux.onMessage(w.say(round.answers[0], 'u1')), Jeux.onMessage(w.say(round.answers[0], 'u2'))]);
    assert.deepEqual(wins, [true, false]);
    assert.deepEqual([...points], [['u1', 1]]);

    await w.run('lancer');
    assert.ok(Jeux.peek('1'));
    await w.run('off');
    assert.equal(store.jeux.enabled, false);
    assert.equal(Jeux.peek('1'), null);
    await w.run('role off');
    assert.equal(store.jeux.role, null);
});

test('un membre sans permission ne peut pas régler les jeux', async () => {
    const w = world();
    const before = structuredClone(store.jeux);
    await w.run('on', false);
    assert.match(body(w.sent[0]).description, /Gérer le serveur/);
    assert.deepEqual(store.jeux, before);
});

test('site des drapeaux en panne : un autre jeu est lancé', async () => {
    const w = world();
    flagsDown = true;
    const settings = { jeux: { enabled: true, channel: '10' } };
    for (let i = 0; i < 60; i++) {
        assert.equal(await Jeux.play(w.client, w.guild, settings), true);
        Jeux.stop('1');
    }
    flagsDown = false;
});

test('minuterie : rien au démarrage, un jeu après l\'intervalle', async t => {
    const w = world();
    Object.assign(store.jeux, { enabled: true, channel: '10', interval: 5 });
    Jeux.stop('1');
    let now = Date.now();
    t.mock.method(Date, 'now', () => now);
    await Jeux.tick(w.client);
    now += 4 * 60_000; await Jeux.tick(w.client);
    assert.equal(w.sent.length, 0);
    now += 60_000; await Jeux.tick(w.client);
    assert.equal(w.sent.length, 1);
    Jeux.stop('1');
});

test('panneau moderne : le rôle est bien prévenu et l\'image du drapeau gardée', async () => {
    const { toV2Body } = require('../src/utils/componentsV2');
    const { EmbedBuilder } = require('discord.js');
    const v2 = toV2Body({
        content: '<@&20>', allowed_mentions: { parse: [], roles: ['20'] },
        embeds: [new EmbedBuilder().setTitle('Trouve le drapeau').setImage('attachment://jeu.png').toJSON()],
    }, { mayEdit: false });
    assert.deepEqual(v2.allowed_mentions.roles, ['20']);
    assert.equal(v2.components[0].content, '<@&20>');
    assert.match(JSON.stringify(v2.components), /attachment:\/\/jeu\.png/);
});

test('panneau de réglage : composants acceptés par discord.js', async () => {
    const w = world();
    let panel;
    w.channel.send = async payload => { panel = payload; return { createMessageComponentCollector: () => ({ on() {} }), edit: async () => {} }; };
    await w.run('');
    assert.equal(panel.components.map(row => row.toJSON()).length, 4);
});

test('nouveaux jeux : énoncés cohérents avec la réponse', async () => {
    assert.equal(GAME_KEYS.length, 22);
    const vowelless = require('../src/config/jeuxData').WORDS.map(([w, h]) => `${h}:${normalize(w).replace(/[aeiouy]/g, '')}`);
    assert.equal(new Set(vowelless).size, vowelless.length);
    const capitals = COUNTRIES.map(([, capital]) => capital);
    assert.equal(new Set(capitals).size, capitals.length);
    const shown = round => /`(.+)`/.exec(round.text)[1].replace(/ /g, '').toLowerCase();
    for (let i = 0; i < 200; i++) {
        const reversed = await GAMES.envers();
        assert.equal(judge(reversed, [...shown(reversed)].reverse().join('')), 'win');
        const coded = await GAMES.code();
        const by = Number(/\*\*(\d)\*\*/.exec(coded.text)[1]);
        const decoded = [...shown(coded)].map(l => String.fromCharCode((l.charCodeAt(0) - 97 - by + 26) % 26 + 97)).join('');
        assert.equal(judge(coded, decoded), 'win');
        const order = await GAMES.ordre();
        assert.equal(judge(order, order.answers[0].replace(/ /g, ', ')), 'win');
        const claim = await GAMES.vraifaux();
        const [, country, capital] = /\*\*(.+?)\*\* est \*\*(.+?)\*\*/.exec(claim.text);
        assert.equal(claim.answers[0], COUNTRIES.some(([c, k]) => c === country && k === capital) ? 'A' : 'B');
    }
});

test('caractère en tête des réponses, une seule fois', () => {
    const { mark } = require('../src/config/brand');
    const { toV2Body, markText } = require('../src/utils/componentsV2');
    const first = embed => toV2Body({ embeds: [embed] }, { mayEdit: false }).components[0].components[0].content;
    assert.equal(first({ title: 'Titre', description: 'texte' }), `### ${mark} Titre\ntexte`);
    assert.equal(first({ description: '✅ Salon créé' }), `${mark} Salon créé`);
    assert.equal(first({ title: `${mark} Titre` }), `### ${mark} Titre`);
    assert.equal(markText('## Titre'), `## ${mark} Titre`);
    assert.equal(markText('<@123>'), '<@123>');
    // Envoi réel par discord.js, texte des membres (raw) compris.
    const { Client, MessagePayload } = require('discord.js');
    const client = new Client({ intents: [] });
    require('../src/utils/componentsV2').install(client);
    const resolve = options => MessagePayload.create({ client }, options).resolveBody().body;
    assert.match(JSON.stringify(resolve({ content: 'Salut' })), new RegExp(`${mark} Salut`));
    assert.equal(resolve({ content: 'Bonjour <@1>' }).content, `${mark} Bonjour <@1>`);
    assert.equal(resolve({ content: 'Salut', raw: true }).content, 'Salut');
});
