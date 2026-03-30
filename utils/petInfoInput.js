const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const config = require('../config');

class PetInfoInput {
    // 顯示寵物資訊輸入頁面
    static async showInputPage(interaction) {
        const embed = this.createInputEmbed();
        const row = this.createInputButtons();
        
        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true
        });
    }
    
    // 創建輸入頁面的 Embed
    static createInputEmbed() {
        return new EmbedBuilder()
            .setTitle('📝 新增寵物資訊')
            .setDescription('請點擊下方按鈕填寫寵物資訊，為毛孩建立領養資料！')
            .setColor(config.colors.primary)
            .addFields(
                { 
                    name: '📋 填寫項目', 
                    value: '• 寵物名稱\n• 寵物類型\n• 品種\n• 年齡\n• 描述\n• 圖片網址',
                    inline: false 
                },
                { 
                    name: '💡 提示', 
                    value: '所有欄位都是必填的，請仔細填寫以幫助毛孩找到溫暖的家。',
                    inline: false 
                }
            )
            .setFooter({ text: '領養代替購買，給牠們一個機會' })
            .setTimestamp();
    }
    
    // 創建輸入按鈕
    static createInputButtons() {
        return new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('open_pet_modal')
                    .setLabel('📝 填寫寵物資訊')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('cancel_pet_input')
                    .setLabel('❌ 取消')
                    .setStyle(ButtonStyle.Secondary)
            );
    }
    
    // 創建表單 Modal
    static createPetModal() {
        const modal = new ModalBuilder()
            .setCustomId('pet_info_modal')
            .setTitle('新增寵物資訊');
        
        // 寵物名稱
        const nameInput = new TextInputBuilder()
            .setCustomId('pet_name')
            .setLabel('寵物名稱')
            .setPlaceholder('例如：小黑、橘子、旺財...')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(50);
        
        // 寵物類型
        const typeInput = new TextInputBuilder()
            .setCustomId('pet_type')
            .setLabel('寵物類型')
            .setPlaceholder('例如：狗狗、貓咪、兔子、鳥類...')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(20);
        
        // 品種
        const breedInput = new TextInputBuilder()
            .setCustomId('pet_breed')
            .setLabel('品種')
            .setPlaceholder('例如：米克斯、黃金獵犬、波斯貓...')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(50);
        
        // 年齡
        const ageInput = new TextInputBuilder()
            .setCustomId('pet_age')
            .setLabel('年齡')
            .setPlaceholder('例如：3個月、2歲、5歲...')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(20);
        
        // 描述
        const descInput = new TextInputBuilder()
            .setCustomId('pet_description')
            .setLabel('描述')
            .setPlaceholder('描述寵物的個性、特點、健康狀況等...')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMinLength(10)
            .setMaxLength(500);
        
        // 圖片網址 (可選)
        const imageInput = new TextInputBuilder()
            .setCustomId('pet_image')
            .setLabel('圖片網址 (選填)')
            .setPlaceholder('https://example.com/pet-image.jpg')
            .setStyle(TextInputStyle.Short)
            .setRequired(false)
            .setMaxLength(500);
        
        // 添加所有輸入框到 Modal
        const firstRow = new ActionRowBuilder().addComponents(nameInput);
        const secondRow = new ActionRowBuilder().addComponents(typeInput);
        const thirdRow = new ActionRowBuilder().addComponents(breedInput);
        const fourthRow = new ActionRowBuilder().addComponents(ageInput);
        const fifthRow = new ActionRowBuilder().addComponents(descInput);
        const sixthRow = new ActionRowBuilder().addComponents(imageInput);
        
        modal.addComponents(firstRow, secondRow, thirdRow, fourthRow, fifthRow, sixthRow);
        
        return modal;
    }
    
    // 處理表單提交
    static async handleModalSubmit(interaction, petDB) {
        // 獲取表單資料
        const name = interaction.fields.getTextInputValue('pet_name');
        const type = interaction.fields.getTextInputValue('pet_type');
        const breed = interaction.fields.getTextInputValue('pet_breed');
        const age = interaction.fields.getTextInputValue('pet_age');
        const description = interaction.fields.getTextInputValue('pet_description');
        const image = interaction.fields.getTextInputValue('pet_image') || config.thumbs.defaultPet;
        
        // 驗證資料
        const validation = this.validatePetData({ name, type, breed, age, description });
        if (!validation.isValid) {
            await interaction.reply({
                content: `❌ 資料驗證失敗：\n${validation.errors.join('\n')}`,
                ephemeral: true
            });
            return;
        }
        
        // 創建寵物物件
        const newPet = {
            name,
            type,
            breed,
            age,
            description,
            image
        };
        
        // 顯示預覽並確認
        await this.showPreviewAndConfirm(interaction, newPet, petDB);
    }
    
    // 驗證寵物資料
    static validatePetData(petData) {
        const errors = [];
        
        if (!petData.name || petData.name.trim().length === 0) {
            errors.push('• 寵物名稱不能為空');
        }
        
        if (!petData.type || petData.type.trim().length === 0) {
            errors.push('• 寵物類型不能為空');
        }
        
        if (!petData.breed || petData.breed.trim().length === 0) {
            errors.push('• 品種不能為空');
        }
        
        if (!petData.age || petData.age.trim().length === 0) {
            errors.push('• 年齡不能為空');
        }
        
        if (!petData.description || petData.description.trim().length < 10) {
            errors.push('• 描述至少需要10個字元');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    
    // 顯示預覽並確認
    static async showPreviewAndConfirm(interaction, petData, petDB) {
        const previewEmbed = this.createPreviewEmbed(petData);
        const row = this.createConfirmButtons();
        
        // 暫存寵物資料到 interaction 的客戶端
        // 使用 Map 來暫存，5分鐘後過期
        if (!global.pendingPets) {
            global.pendingPets = new Map();
        }
        
        const pendingId = `${interaction.user.id}_${Date.now()}`;
        global.pendingPets.set(pendingId, {
            data: petData,
            timestamp: Date.now(),
            userId: interaction.user.id
        });
        
        // 5分鐘後自動清除
        setTimeout(() => {
            if (global.pendingPets.has(pendingId)) {
                global.pendingPets.delete(pendingId);
            }
        }, 5 * 60 * 1000);
        
        await interaction.reply({
            embeds: [previewEmbed],
            components: [row],
            ephemeral: true,
            fetchReply: true
        }).then(reply => {
            // 儲存訊息 ID 以便後續更新
            reply.pendingId = pendingId;
        });
    }
    
    // 創建預覽 Embed
    static createPreviewEmbed(petData) {
        return new EmbedBuilder()
            .setTitle('🔍 寵物資訊預覽')
            .setDescription('請確認以下資訊是否正確：')
            .setColor(config.colors.warning)
            .addFields(
                { name: '🐾 名稱', value: petData.name, inline: true },
                { name: '🐱 類型', value: petData.type, inline: true },
                { name: '🐕 品種', value: petData.breed, inline: true },
                { name: '📅 年齡', value: petData.age, inline: true },
                { name: '📝 描述', value: petData.description, inline: false },
                { name: '🖼️ 圖片', value: petData.image || '未提供', inline: false }
            )
            .setThumbnail(petData.image || config.thumbs.defaultPet)
            .setFooter({ text: '確認無誤後請點擊「確認新增」' })
            .setTimestamp();
    }
    
    // 創建確認按鈕
    static createConfirmButtons() {
        return new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('confirm_add_pet')
                    .setLabel('✅ 確認新增')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('cancel_add_pet')
                    .setLabel('❌ 取消')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId('edit_pet_info')
                    .setLabel('✏️ 重新編輯')
                    .setStyle(ButtonStyle.Secondary)
            );
    }
    
    // 確認新增寵物
    static async confirmAddPet(interaction, petDB) {
        const message = interaction.message;
        const pendingId = message.pendingId;
        
        if (!global.pendingPets || !global.pendingPets.has(pendingId)) {
            await interaction.reply({
                content: '❌ 找不到待新增的寵物資料，請重新填寫。',
                ephemeral: true
            });
            return;
        }
        
        const pending = global.pendingPets.get(pendingId);
        
        // 檢查是否為同一個用戶
        if (pending.userId !== interaction.user.id) {
            await interaction.reply({
                content: '❌ 您無權操作此確認。',
                ephemeral: true
            });
            return;
        }
        
        // 新增寵物到資料庫
        const newPet = petDB.addPet(pending.data);
        
        if (newPet) {
            // 更新統計
            const stats = petDB.getStatistics();
            
            const successEmbed = new EmbedBuilder()
                .setTitle('✅ 寵物新增成功！')
                .setDescription(`已成功新增寵物 **${newPet.name}** 到領養清單！`)
                .setColor(config.colors.success)
                .addFields(
                    { name: '寵物 ID', value: newPet.id, inline: true },
                    { name: '目前可領養總數', value: `${stats.availablePets} 隻`, inline: true },
                    { name: '領養率', value: `${stats.adoptionRate}%`, inline: true }
                )
                .setTimestamp();
            
            await interaction.update({
                embeds: [successEmbed],
                components: []
            });
            
            // 清除暫存資料
            global.pendingPets.delete(pendingId);
            
            console.log(`✅ 新增寵物: ${newPet.name} (${newPet.id}) by ${interaction.user.tag}`);
        } else {
            await interaction.reply({
                content: '❌ 新增寵物失敗，請稍後再試。',
                ephemeral: true
            });
        }
    }
    
    // 取消新增
    static async cancelAddPet(interaction) {
        const message = interaction.message;
        const pendingId = message.pendingId;
        
        if (global.pendingPets && global.pendingPets.has(pendingId)) {
            global.pendingPets.delete(pendingId);
        }
        
        const cancelEmbed = new EmbedBuilder()
            .setTitle('❌ 已取消')
            .setDescription('寵物新增已取消。')
            .setColor(config.colors.error)
            .setTimestamp();
        
        await interaction.update({
            embeds: [cancelEmbed],
            components: []
        });
    }
    
    // 重新編輯
    static async editPetInfo(interaction) {
        const message = interaction.message;
        const pendingId = message.pendingId;
        
        if (!global.pendingPets || !global.pendingPets.has(pendingId)) {
            await interaction.reply({
                content: '❌ 找不到待編輯的寵物資料，請重新填寫。',
                ephemeral: true
            });
            return;
        }
        
        // 重新打開表單
        const modal = this.createPetModal();
        await interaction.showModal(modal);
        
        // 清除暫存資料
        global.pendingPets.delete(pendingId);
    }
}

module.exports = PetInfoInput;