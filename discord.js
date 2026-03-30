const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Events } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
require('dotenv').config();

// 導入寵物資料庫
const petDB = require('./petData.js');

// 當機器人準備就緒
client.once(Events.ClientReady, async () => {
    console.log(`✅ 登入成功！機器人名稱：${client.user.tag}`);
    console.log(`📊 目前可領養數量：${petDB.getAvailableCount()} 隻毛孩`);
    
    // 發送領養板子 (請替換為實際頻道ID)
    const channel = await client.channels.fetch('123456789012345678'); // 替換為您的頻道ID
    if (channel) {
        await sendAdoptionBoard(channel);
    }
});

// 發送領養板子的函數
async function sendAdoptionBoard(channel) {
    const embed = new EmbedBuilder()
        .setTitle('🐾 寵物領養中心 🐾')
        .setDescription('歡迎來到寵物領養中心！點擊下方按鈕查看可領養的寵物，給牠們一個溫暖的家。')
        .setColor(0x00AE86)
        .setThumbnail('https://example.com/pet-logo.png')
        .addFields(
            { name: '📌 領養流程', value: '1️⃣ 點擊「查看寵物」按鈕\n2️⃣ 瀏覽可領養的毛孩\n3️⃣ 點擊「領養」按鈕完成領養', inline: false },
            { name: '🏠 目前可領養數量', value: `${petDB.getAvailableCount()} 隻毛孩`, inline: true },
            { name: '❤️ 已找到家庭', value: `${petDB.getAdoptedCount()} 隻毛孩`, inline: true }
        )
        .setFooter({ text: '請深思熟慮後再領養，給牠們一輩子的承諾' })
        .setTimestamp();

    const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('view_pets')
                .setLabel('🐶 查看可領養寵物')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('adoption_info')
                .setLabel('📋 領養須知')
                .setStyle(ButtonStyle.Secondary)
        );

    await channel.send({ embeds: [embed], components: [row] });
}

// 生成寵物列表頁面 (分頁功能)
async function generatePetListEmbed(page = 0) {
    const availablePets = petDB.getAvailablePets();
    const itemsPerPage = 2;
    const totalPages = Math.ceil(availablePets.length / itemsPerPage);
    
    if (availablePets.length === 0) {
        const embed = new EmbedBuilder()
            .setTitle('😢 目前沒有可領養的寵物')
            .setDescription('目前沒有毛孩等待領養，請稍後再回來看看！')
            .setColor(0xFFA500);
        return { embed, components: [], totalPages: 0 };
    }
    
    const start = page * itemsPerPage;
    const end = start + itemsPerPage;
    const pagePets = availablePets.slice(start, end);
    
    const embed = new EmbedBuilder()
        .setTitle('🐕 可領養寵物列表 🐈')
        .setDescription(`請選擇您想領養的毛孩 (第 ${page + 1}/${totalPages} 頁)`)
        .setColor(0x00AE86);
    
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
    
    // 寵物選擇按鈕 (每個寵物一個按鈕)
    const petRow = new ActionRowBuilder();
    pagePets.forEach(pet => {
        petRow.addComponents(
            new ButtonBuilder()
                .setCustomId(`adopt_${pet.id}`)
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
                .setCustomId(`petlist_prev_${page}`)
                .setLabel('◀ 上一頁')
                .setStyle(ButtonStyle.Secondary)
        );
    }
    if (page < totalPages - 1) {
        navRow.addComponents(
            new ButtonBuilder()
                .setCustomId(`petlist_next_${page}`)
                .setLabel('下一頁 ▶')
                .setStyle(ButtonStyle.Secondary)
        );
    }
    navRow.addComponents(
        new ButtonBuilder()
            .setCustomId('back_to_main')
            .setLabel('🏠 返回主選單')
            .setStyle(ButtonStyle.Danger)
    );
    components.push(navRow);
    
    return { embed, components, totalPages };
}

// 生成領養須知嵌入訊息
function getAdoptionInfoEmbed() {
    return new EmbedBuilder()
        .setTitle('📋 領養須知')
        .setDescription('感謝您願意給毛孩一個溫暖的家！請仔細閱讀以下事項：')
        .setColor(0xFFA500)
        .addFields(
            { name: '1️⃣ 年滿18歲', value: '領養人需年滿18歲，並攜帶身分證件辦理登記。', inline: false },
            { name: '2️⃣ 環境評估', value: '需提供適合寵物生活的環境，貓狗需有足夠活動空間。', inline: false },
            { name: '3️⃣ 經濟能力', value: '寵物醫療、飼料、用品等開銷請自行評估負擔能力。', inline: false },
            { name: '4️⃣ 不棄養承諾', value: '領養後不得隨意棄養，如有困難請聯繫中心協助。', inline: false },
            { name: '5️⃣ 後續追蹤', value: '中心將進行不定期的追蹤訪問，確保寵物獲得良好照顧。', inline: false }
        )
        .setFooter({ text: '領養代替購買，給牠們一個機會' });
}

// 互動事件處理
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isButton()) return;
    
    const customId = interaction.customId;
    
    // 主選單按鈕處理
    if (customId === 'view_pets') {
        await interaction.deferUpdate();
        const { embed, components } = await generatePetListEmbed(0);
        await interaction.editReply({ embeds: [embed], components });
    }
    else if (customId === 'adoption_info') {
        await interaction.deferUpdate();
        const infoEmbed = getAdoptionInfoEmbed();
        const backRow = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('back_to_main')
                    .setLabel('🏠 返回主選單')
                    .setStyle(ButtonStyle.Danger)
            );
        await interaction.editReply({ embeds: [infoEmbed], components: [backRow] });
    }
    else if (customId === 'back_to_main') {
        await interaction.deferUpdate();
        const mainEmbed = new EmbedBuilder()
            .setTitle('🐾 寵物領養中心 🐾')
            .setDescription('歡迎來到寵物領養中心！點擊下方按鈕查看可領養的寵物，給牠們一個溫暖的家。')
            .setColor(0x00AE86)
            .addFields(
                { name: '📌 領養流程', value: '1️⃣ 點擊「查看寵物」按鈕\n2️⃣ 瀏覽可領養的毛孩\n3️⃣ 點擊「領養」按鈕完成領養', inline: false },
                { name: '🏠 目前可領養數量', value: `${petDB.getAvailableCount()} 隻毛孩`, inline: true },
                { name: '❤️ 已找到家庭', value: `${petDB.getAdoptedCount()} 隻毛孩`, inline: true }
            )
            .setFooter({ text: '請深思熟慮後再領養，給牠們一輩子的承諾' })
            .setTimestamp();
        
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('view_pets')
                    .setLabel('🐶 查看可領養寵物')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('adoption_info')
                    .setLabel('📋 領養須知')
                    .setStyle(ButtonStyle.Secondary)
            );
        await interaction.editReply({ embeds: [mainEmbed], components: [row] });
    }
    // 分頁按鈕處理
    else if (customId.startsWith('petlist_prev_')) {
        await interaction.deferUpdate();
        const page = parseInt(customId.split('_')[2]);
        const { embed, components } = await generatePetListEmbed(page - 1);
        await interaction.editReply({ embeds: [embed], components });
    }
    else if (customId.startsWith('petlist_next_')) {
        await interaction.deferUpdate();
        const page = parseInt(customId.split('_')[2]);
        const { embed, components } = await generatePetListEmbed(page + 1);
        await interaction.editReply({ embeds: [embed], components });
    }
    // 領養按鈕處理
    else if (customId.startsWith('adopt_')) {
        const petId = customId.split('_')[1];
        const pet = petDB.getPetById(petId);
        const userId = interaction.user.id;
        
        if (!pet) {
            await interaction.reply({ content: '❌ 該寵物不存在！', ephemeral: true });
            return;
        }
        
        if (pet.status === 'adopted') {
            await interaction.reply({ content: '❌ 這隻寵物已經被領養了！', ephemeral: true });
            return;
        }
        
        // 檢查用戶是否已經領養過其他寵物
        if (petDB.hasUserAdopted(userId)) {
            const existingAdoption = petDB.getUserAdoptedPet(userId);
            await interaction.reply({ 
                content: `❌ 您已經領養了 ${existingAdoption.name}！每位用戶暫時只能領養一隻寵物。`, 
                ephemeral: true 
            });
            return;
        }
        
        // 執行領養
        const success = petDB.adoptPet(petId, userId, pet);
        
        if (success) {
            // 創建領養成功嵌入訊息
            const successEmbed = new EmbedBuilder()
                .setTitle('🎉 領養成功！ 🎉')
                .setDescription(`恭喜您領養了 **${pet.name}**！`)
                .setColor(0x00FF00)
                .addFields(
                    { name: '寵物資訊', value: `**品種：** ${pet.type}\n**年齡：** ${pet.age}\n**介紹：** ${pet.description}`, inline: false },
                    { name: '💡 溫馨提醒', value: '請善待您的毛孩，定時帶牠看醫生、施打疫苗，並給予滿滿的愛！' }
                )
                .setThumbnail(pet.image)
                .setFooter({ text: '如有任何問題，請聯繫管理員' });
            
            // 通知用戶領養成功
            await interaction.reply({ embeds: [successEmbed], ephemeral: true });
            
            // 更新主選單訊息 (更新可領養數量)
            const originalMessage = interaction.message;
            if (originalMessage && originalMessage.embeds && originalMessage.embeds[0].title === '🐾 寵物領養中心 🐾') {
                const updatedEmbed = EmbedBuilder.from(originalMessage.embeds[0])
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
                
                await originalMessage.edit({ embeds: [updatedEmbed] });
            }
            
            // 在頻道發送領養公告
            const channel = interaction.channel;
            const announcementEmbed = new EmbedBuilder()
                .setTitle('🏡 新家庭誕生！')
                .setDescription(`${interaction.user} 領養了 **${pet.name}**！\n祝福牠們未來幸福快樂！`)
                .setColor(0xFFD700)
                .setTimestamp();
            await channel.send({ embeds: [announcementEmbed] });
        } else {
            await interaction.reply({ content: '❌ 領養失敗，請稍後再試！', ephemeral: true });
        }
    }
});

// 登入機器人
client.login(process.env.DISCORD_BOT_TOKEN); // 請替換為您的Bot Token