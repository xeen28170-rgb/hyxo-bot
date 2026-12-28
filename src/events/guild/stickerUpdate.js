'use strict';

const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'stickerUpdate',
    async run(_client, before, after) {
        if (after.guild && before.name !== after.name) await LogDispatcher.send(after.guild, 'emojiLogs', EmbedHelper.info('Sticker renommé', `**${before.name}** → **${after.name}**`));
    },
};
