const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

async function generatePetListEmbed(page = 0, petDB) {
    const availablePets = petDB.getAvailablePets();
    const itemsPerPage = config.pagination.itemsPerPage;
    const totalPages = Math.ceil(availablePets.length / itemsPerPage);
    
    if (availablePets.length === 0) {
        const embed = new EmbedBuilder()
            .setTitle(config.embeds.titles.noPets)
            .setDescription(config.embeds.descriptions.noPets)
            .setColor(config.colors.warning);
        return { embed, components: [], totalPages: 0 };
    }
    
    const start = page * itemsPerPage;
    const end = start + itemsPerPage;
    const pagePets = availablePets.slice(start, end);
    
    const embed = new EmbedBuilder()
        .setTitle(config.embeds.titles.petList)
        .setDescription(`請選擇您想領養的毛孩 (第 ${page + 1}/${totalPages} 頁)`)
        .setColor(config.colors.primary);
    
    // 添加寵物到嵌入訊息
    pagePets.forEach(pet => {
        embed.addFields({
            name: `${pet.name} (${pet.type})`,
            value: `**年齡：** ${pet.age}\n**介紹：** ${pet.description}\n**ID：** \`${pet.id}\``,
            inline: false
        });
    });
    
    // 創建按鈕行
    const components = [];
    
    // 寵物選擇按鈕
    const petRow = new ActionRowBuilder();
    pagePets.forEach(pet => {
        petRow.addComponents(
            new ButtonBuilder()
                .setCustomId(`adopt_${pet.id}`)  // 格式: adopt_pet_001
                .setLabel(`領養 ${pet.name}`)
                .setStyle(ButtonStyle.Success)
        );
    });
    components.push(petRow);
    
    // 分頁控制按鈕
    const navRow = new ActionRowBuilder();
    if (page > 0) {
        navRow.addComponents(
            new ButtonBuilder()
                .setCustomId(`petlist_prev_${page}`)  // 格式: petlist_prev_0
                .setLabel(config.buttons.labels.prevPage)
                .setStyle(ButtonStyle.Secondary)
        );
    }
    if (page < totalPages - 1) {
        navRow.addComponents(
            new ButtonBuilder()
                .setCustomId(`petlist_next_${page}`)  // 格式: petlist_next_0
                .setLabel(config.buttons.labels.nextPage)
                .setStyle(ButtonStyle.Secondary)
        );
    }
    navRow.addComponents(
        new ButtonBuilder()
            .setCustomId(config.buttons.ids.backToMain)
            .setLabel(config.buttons.labels.backToMain)
            .setStyle(ButtonStyle.Danger)
    );
    components.push(navRow);
    
    return { embed, components, totalPages };
}

module.exports = { generatePetListEmbed };