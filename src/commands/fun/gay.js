'use strict';

const Helpers = require('../../utils/helpers');
const Fun = require('../../services/funService');
const { fail, info } = require('../../utils/commandKit');

module.exports = {
    name: 'gay',
    category: 'fun',
    description: 'Calcule un pourcentage au hasard, pour rire',
    usage: '[@membre]',
    async run(_client, message, args) {
        const member = args.length ? await Helpers.resolveMember(message.guild, args.join(' ')) : message.member;
        if (!member) return fail(message, 'Membre introuvable.');
        return info(message, 'Gay-o-mètre', `<@${member.id}> est gay à **${Fun.percent('gay', member.id)} %** aujourd'hui.`);
    },
};
