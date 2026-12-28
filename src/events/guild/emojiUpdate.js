'use strict';

const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'emojiUpdate',
    async run(_client, before, after) {
        if (after.guild && before.name !== after.name) await LogDispatcher.send(after.guild, 'emojiLogs', EmbedHelper.info('Emoji renommé', `**${before.name}** → **${after.name}**`));
    },
};
