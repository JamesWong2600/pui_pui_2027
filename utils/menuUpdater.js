const { EmbedBuilder } = require('discord.js');

async function updateMainMenuStats(message, petDB) {
    if (!message || !message.embeds || message.embeds[0].title !== '🐾 寵物領養中心 🐾') {
        return;
    }
    
    const updatedEmbed = EmbedBuilder.from(message.embeds[0])
        .spliceFields(1, 1, { 
            name: '🏠 目前可領養數量', 
            value: `${petDB.getAvailableCount()} 隻毛孩`, 
            inline: true 
        })
        .spliceFields(2, 1, {
            name: '❤️ 已找到家庭',
            value: `${petDB.getAdoptedCount()} 隻毛孩`,
            inline: true
        });
    
    await message.edit({ embeds: [updatedEmbed] });
}

module.exports = { updateMainMenuStats };