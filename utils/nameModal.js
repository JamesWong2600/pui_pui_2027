const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

class NameModal {
    static async showNameModal(interaction, animal) {
        const modal = new ModalBuilder()
            .setCustomId('pet_name_modal')
            .setTitle(`為您的${animal.name}命名`);
        
        const nameInput = new TextInputBuilder()
            .setCustomId('pet_name')
            .setLabel('寵物名稱')
            .setPlaceholder(`例如：${animal.defaultName}、旺財、小可愛...`)
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(20);
        
        const actionRow = new ActionRowBuilder().addComponents(nameInput);
        modal.addComponents(actionRow);
        
        // 將動物資訊儲存到客戶端變數中，而不是 interaction
        if (!global.pendingAdoptions) {
            global.pendingAdoptions = new Map();
        }
        
        // 使用 customId 作為 key 來儲存動物資訊
        const modalId = `modal_${interaction.user.id}_${Date.now()}`;
        modal.setCustomId(modalId);
        
        global.pendingAdoptions.set(modalId, {
            userId: interaction.user.id,
            animal: animal,
            timestamp: Date.now()
        });
        
        // 5分鐘後自動清除
        setTimeout(() => {
            if (global.pendingAdoptions.has(modalId)) {
                global.pendingAdoptions.delete(modalId);
            }
        }, 5 * 60 * 1000);
        
        await interaction.showModal(modal);
    }
    
    static async handleNameSubmit(interaction, petDB) {
        const petName = interaction.fields.getTextInputValue('pet_name');
        const modalId = interaction.customId;
        
        console.log('Modal ID:', modalId);
        console.log('Pending adoptions:', global.pendingAdoptions);
        
        // 從暫存中獲取動物資訊
        const pending = global.pendingAdoptions ? global.pendingAdoptions.get(modalId) : null;
        
        if (!pending) {
            console.log('找不到動物資訊，modalId:', modalId);
            await interaction.reply({
                content: '❌ 發生錯誤，請重新選擇動物。',
                ephemeral: true
            });
            return;
        }
        
        const animal = pending.animal;
        
        console.log('找到動物:', animal);
        
        if (!animal) {
            await interaction.reply({
                content: '❌ 發生錯誤，請重新選擇動物。',
                ephemeral: true
            });
            return;
        }
        
        // 執行領養
        const result = petDB.adoptPet(interaction.user.id, animal.id, petName);
        
        if (result.success) {
            const successEmbed = new EmbedBuilder()
                .setTitle('🎉 領養成功！ 🎉')
                .setDescription(`恭喜您領養了 **${petName}** ${animal.emoji}！`)
                .setColor(config.colors.success)
                .addFields(
                    { name: '寵物資訊', value: `**種類：** ${animal.name}\n**描述：** ${animal.description}`, inline: false },
                    { name: '💡 溫馨提醒', value: '記得定時餵食和陪伴您的寵物，牠會越來越開心！', inline: false },
                    { name: '📋 常用指令', value: '`!pet` - 查看寵物狀態\n`!feed` - 餵食寵物\n`!play` - 陪寵物玩耍\n`!rename` - 重新命名', inline: false }
                )
                .setThumbnail(animal.image)
                .setFooter({ text: '好好照顧您的毛小孩吧！' });
            
            await interaction.reply({ embeds: [successEmbed], ephemeral: true });
            
            // 清除暫存
            global.pendingAdoptions.delete(modalId);
        } else {
            await interaction.reply({
                content: `❌ 領養失敗：${result.reason === 'already_have_pet' ? '您已經有寵物了！' : '發生錯誤'}`,
                ephemeral: true
            });
        }
    }
}

module.exports = NameModal;