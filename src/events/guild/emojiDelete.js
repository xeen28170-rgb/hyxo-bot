'use strict';

const LogDispatcher = require('../../utils/logDispatcher');
const EmbedHelper = require('../../utils/embedBuilder');

module.exports = {
    name: 'emojiDelete',
    async run(_client, item) {
        if (item.guild) await LogDispatcher.send(item.guild, 'emojiLogs', EmbedHelper.info('Emoji supprimé', `**${item.name}** (\`${item.id}\`)`));
    },
};
