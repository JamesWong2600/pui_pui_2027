const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

async function showAdoptionOptions(context, petDB) {
    // 判斷是 Message 還是 Interaction
    const isInteraction = context.isButton !== undefined;
    
    // 檢查是否已經有寵物
    if (petDB.hasUserPet(context.user ? context.user.id : context.author.id)) {
        const userId = context.user ? context.user.id : context.author.id;
        const currentPet = petDB.getUserPet(userId);
        
        const embed = new EmbedBuilder()
            .setTitle('❌ 您已經有寵物了！')
            .setDescription(`您已經領養了 **${currentPet.petName}** ${currentPet.emoji}\n\n每位玩家只能擁有一隻寵物。`)
            .setColor(config.colors.error)
            .addFields(
                { name: '寵物名稱', value: currentPet.petName, inline: true },
                { name: '種類', value: currentPet.animalName, inline: true },
                { name: '等級', value: `${currentPet.level} 級`, inline: true }
            );
        
        if (isInteraction) {
            await context.reply({ embeds: [embed], ephemeral: true });
        } else {
            await context.reply({ embeds: [embed] });
        }
        return;
    }

    // 隨機選擇4種動物
    const animals = petDB.getRandomAnimals(4);
    
    const embed = new EmbedBuilder()
        .setTitle('🐾 歡迎來到寵物領養中心 🐾')
        .setDescription('請選擇您想領養的動物！\n\n點擊下方按鈕選擇您的新夥伴：')
        .setColor(config.colors.primary)
        .setFooter({ text: '選擇後可以為寵物命名' });
    
    // 添加動物資訊
    animals.forEach((animal) => {
        embed.addFields({
            name: `${animal.emoji} ${animal.name}`,
            value: `${animal.description}`,
            inline: false
        });
    });
    
    // 創建按鈕
    const row = new ActionRowBuilder();
    animals.forEach(animal => {
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`adopt_${animal.id}`)
                .setLabel(`${animal.emoji} 領養 ${animal.name}`)
                .setStyle(ButtonStyle.Success)
        );
    });
    
    if (isInteraction) {
        await context.reply({ embeds: [embed], components: [row], ephemeral: true });
    } else {
        await context.reply({ embeds: [embed], components: [row] });
    }
}

async function handleAdoption(interaction, petDB) {
    const animalId = interaction.customId.replace('adopt_', '');
    const animal = petDB.getAnimalById(animalId);
    
    if (!animal) {
        await interaction.reply({ 
            content: '❌ 選擇的動物不存在！', 
            ephemeral: true 
        });
        return;
    }
    
    // 直接傳遞 animal 給 NameModal
    const NameModal = require('../utils/nameModal.js');
    await NameModal.showNameModal(interaction, animal);
}

module.exports = { showAdoptionOptions, handleAdoption };