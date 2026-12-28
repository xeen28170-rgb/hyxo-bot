'use strict';

const Helpers = require('../../utils/helpers');
const Blacklist = require('../../models/Blacklist');
const { ok, fail } = require('../../utils/commandKit');

module.exports = {
    name: 'editblacklist',
    category: 'owners',
    description: 'Modifie la raison de blacklist d\'un membre',
    usage: '<@membre> <raison>',
    ownerOnly: true,
    async run(_client, message, args) {
        const id = Helpers.resolveUserId(args[0]);
        const reason = args.slice(1).join(' ').trim().slice(0, 400);
        if (!id || !reason) return fail(message, 'Indique un membre et la nouvelle raison.');
        if (!await Blacklist.findOne({ userId: id })) return fail(message, 'Ce membre n\'est pas blacklisté.');
        await Blacklist.findOneAndUpdate({ userId: id }, { reason });
        return ok(message, `Raison mise à jour pour <@${id}> : ${reason}`);
    },
};
