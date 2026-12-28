'use strict';

const Helpers = require('../../utils/helpers');
const { modTarget } = require('../../utils/modTarget');
const { sendList } = require('../../utils/commandKit');
const { keyStore } = require('../../models/KeyStore');

const notes = keyStore('notes.json');


module.exports = {
    name: 'notes',
    category: 'moderation',
    description: 'Affiche les notes du staff sur un membre',
    usage: '<membre>',
    permissions: ['ModerateMembers'],
    async run(client, message, args) {
        const target = await modTarget(client, message, args, { hierarchy: false });
        if (!target) return;
        const list = notes.get(`${message.guild.id}:${target.id}`) || [];
        return sendList(message, `Notes de ${target.tag}`, list.map(n => `**#${n.id}** · ${n.text}\n-# <@${n.by}> · ${Helpers.discordTimestamp(n.at, 'R')}`), { empty: 'Aucune note.', perPage: 8 });
    },
};
