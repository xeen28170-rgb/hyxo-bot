'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Collection } = require('discord.js');
const Guild = require('../src/models/Guild');
const Bump = require('../src/services/bumpService');
const command = require('../src/commands/config/bump');

function setup(t, bump) {
    const settings = { config: { bump } };
    t.mock.method(Guild, 'findOne', async () => settings);
    t.mock.method(Guild, 'updateOne', async (_query, updates) => {
        for (const [key, value] of Object.entries(updates)) {
            if (key === 'config.bump') settings.config.bump = value;
            else settings.config.bump[key.split('.').pop()] = value;
        }
    });
    const sent = [];
    const channel = { id: '10', name: 'bump', isTextBased: () => true, permissionsFor: () => ({ has: () => true }), send: async payload => sent.push(payload) };
    const guild = { id: '1', name: 'Test', channels: { cache: new Collection([['10', channel]]) }, roles: { cache: new Collection([['20', { id: '20', name: 'Bumpers' }]]) }, members: { me: {} } };
    const client = { guilds: { cache: new Collection([['1', guild]]) } };
    return { settings, sent, channel, guild, client };
}
const reply = (guild, embed, over = {}) => ({ id: 'm1', guild, createdTimestamp: 1000, author: { id: Bump.DISBOARD_ID }, embeds: [embed], ...over });

test('bump : seul un succès de Disboard compte', () => {
    const done = { description: 'Bump effectué ! :thumbsup:' };
    assert.equal(Bump.isSuccess(reply({}, done)), true);
    assert.equal(Bump.isSuccess(reply({}, { description: '?', image: { url: 'https://disboard.org/images/bot-command-image-bump.png' } })), true);
    assert.equal(Bump.isSuccess(reply({}, { description: 'Please wait another 42 minutes until the server can be bumped' })), false);
    assert.equal(Bump.isSuccess(reply({}, done, { author: { id: '999' } })), false);
});

test('bump : rappel unique deux heures après', async t => {
    const { settings, sent, guild, client } = setup(t, { enabled: true, channelId: '10', roleId: '20' });
    const message = reply(guild, { description: 'Bump done!' });
    assert.equal(await Bump.onMessage(client, message, settings), true);
    assert.equal(await Bump.onMessage(client, message, settings), false);
    await Bump.process(client, 1000 + Bump.COOLDOWN - 1);
    assert.equal(sent.length, 0);
    await Bump.process(client, 1000 + Bump.COOLDOWN);
    await Bump.process(client, 1000 + Bump.COOLDOWN + 60_000);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].content, '<@&20>');
    assert.deepEqual(sent[0].allowedMentions.roles, ['20']);
});

test('bump : commande on / off', async t => {
    const { settings, guild, client, channel } = setup(t, undefined);
    const message = () => ({ guild, channel, guildSettings: settings });
    await command.run(client, message(), ['on', '<#10>', '<@&20>']);
    assert.deepEqual(settings.config.bump, { enabled: true, channelId: '10', roleId: '20' });
    await command.run(client, message(), ['off']);
    assert.equal(settings.config.bump.enabled, false);
    await command.run(client, message(), ['on', 'inconnu']);
    assert.equal(settings.config.bump.enabled, false);
});
