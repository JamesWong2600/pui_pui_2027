const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function getAdoptionInfoEmbed() {
    return new EmbedBuilder()
        .setTitle(config.embeds.titles.adoptionInfo)
        .setDescription(config.embeds.descriptions.adoptionInfo)
        .setColor(config.colors.warning)
        .addFields(
            { name: '1️⃣ 年滿18歲', value: '領養人需年滿18歲，並攜帶身分證件辦理登記。', inline: false },
            { name: '2️⃣ 環境評估', value: '需提供適合寵物生活的環境，貓狗需有足夠活動空間。', inline: false },
            { name: '3️⃣ 經濟能力', value: '寵物醫療、飼料、用品等開銷請自行評估負擔能力。', inline: false },
            { name: '4️⃣ 不棄養承諾', value: '領養後不得隨意棄養，如有困難請聯繫中心協助。', inline: false },
            { name: '5️⃣ 後續追蹤', value: '中心將進行不定期的追蹤訪問，確保寵物獲得良好照顧。', inline: false }
        )
        .setFooter({ text: config.embeds.footers.adoptionInfo });
}

module.exports = { getAdoptionInfoEmbed };