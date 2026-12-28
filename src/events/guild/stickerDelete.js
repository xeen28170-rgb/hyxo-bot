'use strict';

const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'stickerDelete',
    async run(_client, item) {
        if (item.guild) await LogDispatcher.send(item.guild, 'emojiLogs', EmbedHelper.info('Sticker supprimé', `**${item.name}** (\`${item.id}\`)`));
    },
};
