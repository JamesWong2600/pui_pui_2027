const { generatePetListEmbed } = require('../utils/embedGenerator');

async function handlePaginationButtons(interaction, petDB) {
    await interaction.deferUpdate();
    
    const { customId } = interaction;
    
    // 解析 customId: petlist_prev_0 或 petlist_next_0
    const parts = customId.split('_');
    const currentPage = parseInt(parts[2]);
    const isPrev = parts[1] === 'prev';
    
    const newPage = isPrev ? currentPage - 1 : currentPage + 1;
    
    const { embed, components } = await generatePetListEmbed(newPage, petDB);
    await interaction.editReply({ embeds: [embed], components });
}

module.exports = { handlePaginationButtons };