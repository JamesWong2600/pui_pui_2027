const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { generatePetListEmbed } = require('../utils/embedGenerator');
const { getAdoptionInfoEmbed } = require('../utils/adoptionInfo');
const config = require('../config');

async function handleMainMenuButtons(interaction, petDB) {
    const { customId } = interaction;
    await interaction.deferUpdate();
    
    switch (customId) {
        case config.buttons.ids.viewPets:
            const { embed, components } = await generatePetListEmbed(0, petDB);
            await interaction.editReply({ embeds: [embed], components });
            break;
            
        case config.buttons.ids.adoptionInfo:
            const infoEmbed = getAdoptionInfoEmbed();
            const backRow = createBackButton();
            await interaction.editReply({ embeds: [infoEmbed], components: [backRow] });
            break;
            
        case config.buttons.ids.backToMain:
            const mainEmbed = createMainMenuEmbed(petDB);
            const mainRow = createMainMenuButtons();
            await interaction.editReply({ embeds: [mainEmbed], components: [mainRow] });
            break;
    }
}

function createMainMenuEmbed(petDB) {
    return new EmbedBuilder()
        .setTitle(config.embeds.titles.mainMenu)
        .setDescription(config.embeds.descriptions.mainMenu)
        .setColor(config.colors.primary)
        .addFields(
            { 
                name: config.embeds.fields.adoptionProcess.name, 
                value: config.embeds.fields.adoptionProcess.value, 
                inline: false 
            },
            { 
                name: config.embeds.fields.availableCount.name, 
                value: config.getFieldValue('availableCount', { count: petDB.getAvailableCount() }), 
                inline: true 
            },
            { 
                name: config.embeds.fields.adoptedCount.name, 
                value: config.getFieldValue('adoptedCount', { count: petDB.getAdoptedCount() }), 
                inline: true 
            }
        )
        .setFooter({ text: config.embeds.footers.mainMenu })
        .setTimestamp();
}

function createMainMenuButtons() {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId(config.buttons.ids.viewPets)
                .setLabel(config.buttons.labels.viewPets)
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId(config.buttons.ids.adoptionInfo)
                .setLabel(config.buttons.labels.adoptionInfo)
                .setStyle(ButtonStyle.Secondary)
        );
}

function createBackButton() {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId(config.buttons.ids.backToMain)
                .setLabel(config.buttons.labels.backToMain)
                .setStyle(ButtonStyle.Danger)
        );
}

module.exports = { handleMainMenuButtons };