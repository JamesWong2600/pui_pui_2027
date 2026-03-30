const { handleMainMenuButtons } = require('./mainMenuHandler');
const { handlePaginationButtons } = require('./paginationHandler');
const { showAdoptionOptions, handleAdoption } = require('./adoptionHandler');
const config = require('../config');

async function handleButtonInteraction(interaction, petDB) {
    const { customId } = interaction;
    const buttonIds = config.buttons.ids;
    
    // 處理領養按鈕
    if (customId.startsWith('adopt_')) {
        await handleAdoption(interaction, petDB);
        return;
    }
    
    // 主選單按鈕
    if (customId === buttonIds.viewPets || 
        customId === buttonIds.adoptionInfo || 
        customId === buttonIds.backToMain) {
        await handleMainMenuButtons(interaction, petDB);
        return;
    }
    
    // 分頁按鈕
    if (customId.startsWith(buttonIds.petlistPrev) || 
        customId.startsWith(buttonIds.petlistNext)) {
        await handlePaginationButtons(interaction, petDB);
        return;
    }
    
    console.log(`⚠️ 未處理的按鈕: ${customId}`);
}

module.exports = { handleButtonInteraction };