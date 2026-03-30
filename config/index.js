const fs = require('fs');
const path = require('path');

// 讀取 JSON 配置
const botConfig = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'botConfig.json'), 'utf8')
);

// 導出配置，方便使用
module.exports = {
    ...botConfig,
    
    getChannelId(channelName) {
        return this.channels[channelName] || null;
    },
    
    getColor(colorName) {
        return this.colors[colorName] || this.colors.primary;
    },
    
    getButtonId(buttonName) {
        return this.buttons.ids[buttonName] || null;
    },
    
    getButtonLabel(buttonName) {
        return this.buttons.labels[buttonName] || '';
    },
    
    getErrorMessage(errorKey, replacements = {}) {
        let message = this.messages.errors[errorKey] || '發生錯誤';
        Object.keys(replacements).forEach(key => {
            message = message.replace(`{${key}}`, replacements[key]);
        });
        return message;
    },
    
    getSuccessMessage(successKey, replacements = {}) {
        let message = this.messages.success[successKey] || '操作成功';
        Object.keys(replacements).forEach(key => {
            message = message.replace(`{${key}}`, replacements[key]);
        });
        return message;
    },
    
    getFieldValue(fieldKey, replacements = {}) {
        let value = this.embeds.fields[fieldKey]?.value || '';
        Object.keys(replacements).forEach(key => {
            value = value.replace(`{${key}}`, replacements[key]);
        });
        return value;
    }
};