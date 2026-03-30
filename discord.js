const { Client, GatewayIntentBits, Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});
require('dotenv').config();

// 導入模組
const petDB = require('./database/petData');
const config = require('./config');
const { handleButtonInteraction } = require('./handlers/buttonHandler');
const { showAdoptionOptions } = require('./handlers/adoptionHandler');
const NameModal = require('./utils/nameModal');
// 當機器人準備就緒
client.once(Events.ClientReady, async () => {
    console.log(`✅ 登入成功！機器人名稱：${client.user.tag}`);
    console.log(`📊 寵物系統統計：`);
    const stats = petDB.getStatistics();
    console.log(`   - 總領養數：${stats.totalAdoptions}`);
    console.log(`   - 活躍寵物：${stats.activePets}`);
    console.log(`   - 可領養種類：${stats.availableAnimals}`);
    console.log(`⚙️ 使用配置版本：${config.bot.version}`);
    console.log('\n💡 可用指令：');
    console.log('   !adopt - 領養寵物');
    console.log('   !pet - 查看寵物狀態');
    console.log('   !feed - 餵食寵物');
    console.log('   !play - 陪寵物玩耍');
    console.log('   !rename <名字> - 重新命名寵物');
    console.log('   !stats - 查看伺服器統計');
});

// 處理訊息指令
client.on(Events.MessageCreate, async message => {
    // 忽略機器人自己的訊息
    if (message.author.bot) return;

    // ========== 領養系統 ==========
    
    // 領養寵物
    if (message.content === '!adopt') {
        // 檢查是否已經有寵物
        if (petDB.hasUserPet(message.author.id)) {
            const currentPet = petDB.getUserPet(message.author.id);
            const embed = new EmbedBuilder()
                .setTitle('❌ 您已經有寵物了！')
                .setDescription(`您已經領養了 **${currentPet.petName}** ${currentPet.emoji}\n\n每位玩家只能擁有一隻寵物。`)
                .setColor(config.colors.error)
                .addFields(
                    { name: '寵物名稱', value: currentPet.petName, inline: true },
                    { name: '種類', value: currentPet.animalName, inline: true },
                    { name: '等級', value: `${currentPet.level} 級`, inline: true }
                )
                .setFooter({ text: '使用 !pet 查看詳細狀態' });
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        await showAdoptionOptions(message, petDB);
        return;
    }
    
    // 查看寵物狀態
    if (message.content === '!pet') {
        const status = petDB.getPetStatus(message.author.id);
        
        if (!status) {
            const embed = new EmbedBuilder()
                .setTitle('🐾 您還沒有寵物')
                .setDescription('使用 `!adopt` 指令來領養一隻可愛的寵物吧！')
                .setColor(config.colors.warning)
                .setFooter({ text: '領養代替購買，給牠們一個溫暖的家' });
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        const animal = petDB.getAnimalById(status.pet.animalType);
        const nextLevelExp = status.nextLevelExp;
        
        const embed = new EmbedBuilder()
            .setTitle(`${status.pet.emoji} ${status.pet.petName} 的狀態`)
            .setColor(config.colors.info)
            .setThumbnail(animal?.image || config.thumbs.defaultPet)
            .addFields(
                { 
                    name: '📋 基本資訊', 
                    value: `**種類：** ${status.pet.animalName}\n**等級：** ${status.pet.level} 級\n**經驗：** ${status.pet.exp}/${status.pet.level * 100}\n**進度：** ${Math.floor((status.pet.exp / (status.pet.level * 100)) * 100)}%`,
                    inline: false 
                },
                { 
                    name: '😊 心情狀態', 
                    value: `**快樂度：** ${status.pet.happiness}/100 (${status.happinessStatus})\n**飢餓度：** ${status.pet.hunger}/100 (${status.hungerStatus})`,
                    inline: false 
                },
                { 
                    name: '📅 領養時間', 
                    value: `<t:${Math.floor(new Date(status.pet.adoptedAt).getTime() / 1000)}:R>`,
                    inline: false 
                }
            )
            .setFooter({ text: '記得定時餵食和陪伴寵物喔！' });
        
        // 添加升級進度條
        if (nextLevelExp > 0) {
            const progressBar = createProgressBar(status.pet.exp, status.pet.level * 100, 10);
            embed.addFields({
                name: '📈 升級進度',
                value: `${progressBar} ${status.pet.exp}/${status.pet.level * 100}`,
                inline: false
            });
        }
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // 餵食寵物
    if (message.content === '!feed') {
        const result = petDB.feedPet(message.author.id);
        
        if (!result.success) {
            const embed = new EmbedBuilder()
                .setTitle('❌ 餵食失敗')
                .setDescription('您還沒有寵物！使用 `!adopt` 領養一隻寵物吧！')
                .setColor(config.colors.error);
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        const embed = new EmbedBuilder()
            .setTitle('🍖 餵食成功！')
            .setDescription(`您餵食了 **${result.pet.petName}** ${result.pet.emoji}`)
            .setColor(config.colors.success)
            .addFields(
                { name: '🍽️ 飢餓度', value: `-${result.hungerReduced}`, inline: true },
                { name: '😊 快樂度', value: `+${result.happinessIncreased}`, inline: true },
                { name: '⭐ 經驗值', value: `+${result.expGained}`, inline: true }
            );
        
        if (result.leveledUp) {
            embed.addFields({ 
                name: '🎉 升級啦！ 🎉', 
                value: `恭喜 **${result.pet.petName}** 升到 **${result.pet.level} 級**！`, 
                inline: false 
            });
        }
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // 陪寵物玩耍
    if (message.content === '!play') {
        const result = petDB.playWithPet(message.author.id);
        
        if (!result.success) {
            const embed = new EmbedBuilder()
                .setTitle('❌ 玩耍失敗')
                .setDescription('您還沒有寵物！使用 `!adopt` 領養一隻寵物吧！')
                .setColor(config.colors.error);
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        const embed = new EmbedBuilder()
            .setTitle('🎾 玩耍成功！')
            .setDescription(`您和 **${result.pet.petName}** ${result.pet.emoji} 玩了遊戲！`)
            .setColor(config.colors.success)
            .addFields(
                { name: '😊 快樂度', value: `+${result.happinessIncreased}`, inline: true },
                { name: '🍽️ 飢餓度', value: `+${result.hungerIncreased}`, inline: true },
                { name: '⭐ 經驗值', value: `+${result.expGained}`, inline: true }
            );
        
        if (result.leveledUp) {
            embed.addFields({ 
                name: '🎉 升級啦！ 🎉', 
                value: `恭喜 **${result.pet.petName}** 升到 **${result.pet.level} 級**！`, 
                inline: false 
            });
        }
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // 重新命名寵物
    if (message.content.startsWith('!rename ')) {
        const newName = message.content.slice(8).trim();
        
        if (!newName) {
            const embed = new EmbedBuilder()
                .setTitle('❌ 改名失敗')
                .setDescription('請輸入新名字！\n範例：`!rename 旺財`')
                .setColor(config.colors.error);
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        if (newName.length > 20) {
            const embed = new EmbedBuilder()
                .setTitle('❌ 改名失敗')
                .setDescription('寵物名稱不能超過20個字！')
                .setColor(config.colors.error);
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        const result = petDB.renamePet(message.author.id, newName);
        
        if (!result.success) {
            const embed = new EmbedBuilder()
                .setTitle('❌ 改名失敗')
                .setDescription('您還沒有寵物！使用 `!adopt` 領養一隻寵物吧！')
                .setColor(config.colors.error);
            
            await message.reply({ embeds: [embed] });
            return;
        }
        
        const embed = new EmbedBuilder()
            .setTitle('✅ 改名成功！')
            .setDescription(`您的寵物已改名為 **${newName}** ${result.pet.emoji}`)
            .setColor(config.colors.success);
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // 查看伺服器統計
    if (message.content === '!stats') {
        const stats = petDB.getStatistics();
        const userPets = petDB.userPets.userPets;
        
        // 計算等級分布
        const levelDistribution = {};
        userPets.forEach(pet => {
            const level = pet.level;
            levelDistribution[level] = (levelDistribution[level] || 0) + 1;
        });
        
        const embed = new EmbedBuilder()
            .setTitle('📊 寵物領養中心統計')
            .setColor(config.colors.info)
            .addFields(
                { name: '🐾 總領養數', value: `${stats.totalAdoptions} 次`, inline: true },
                { name: '🏠 活躍寵物', value: `${stats.activePets} 隻`, inline: true },
                { name: '🦊 可領養種類', value: `${stats.availableAnimals} 種`, inline: true },
                { name: '📈 等級分布', value: formatLevelDistribution(levelDistribution), inline: false }
            )
            .setFooter({ text: '快來領養你的第一隻寵物吧！' })
            .setTimestamp();
        
        await message.reply({ embeds: [embed] });
        return;
    }
    
    // 幫助指令
    if (message.content === '!help') {
        const embed = new EmbedBuilder()
            .setTitle('🐾 寵物領養機器人 - 指令列表')
            .setDescription('歡迎來到寵物領養中心！以下是所有可用指令：')
            .setColor(config.colors.primary)
            .addFields(
                { name: '🎮 基本指令', value: '`!adopt` - 領養新寵物\n`!pet` - 查看寵物狀態\n`!rename <名字>` - 重新命名寵物', inline: false },
                { name: '🍖 互動指令', value: '`!feed` - 餵食寵物\n`!play` - 陪寵物玩耍', inline: false },
                { name: '📊 資訊指令', value: '`!stats` - 查看伺服器統計\n`!help` - 顯示此幫助訊息', inline: false },
                { name: '💡 小提示', value: '定期餵食和玩耍可以提升寵物等級！寵物餓太久會不開心喔～', inline: false }
            )
            .setFooter({ text: '好好照顧你的毛小孩吧！' });
        
        await message.reply({ embeds: [embed] });
        return;
    }
});

// 輔助函數：創建進度條
function createProgressBar(current, max, length = 10) {
    const percentage = current / max;
    const filledLength = Math.floor(percentage * length);
    const emptyLength = length - filledLength;
    
    const filled = '█'.repeat(filledLength);
    const empty = '░'.repeat(emptyLength);
    
    return `${filled}${empty}`;
}

// 輔助函數：格式化等級分布
function formatLevelDistribution(distribution) {
    if (Object.keys(distribution).length === 0) {
        return '暫無寵物資料';
    }
    
    const sortedLevels = Object.keys(distribution).sort((a, b) => a - b);
    return sortedLevels.map(level => `Lv.${level}：${distribution[level]} 隻`).join('\n');
}

// 處理 Modal 提交
client.on(Events.InteractionCreate, async interaction => {
    // 處理命名 Modal
    if (interaction.isModalSubmit() && interaction.customId === 'pet_name_modal') {
        await NameModal.handleNameSubmit(interaction, petDB);
        return;
    }
    
    // 處理按鈕互動
    if (!interaction.isButton()) return;
    await handleButtonInteraction(interaction, petDB);
});

// 登入機器人
client.login(process.env.DISCORD_BOT_TOKEN);