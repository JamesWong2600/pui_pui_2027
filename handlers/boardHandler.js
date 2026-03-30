const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

async function sendAdoptionBoard(channel, petDB) {
    const embed = createMainMenuEmbed(petDB);
    const row = createMainMenuButtons();
    
    await channel.send({ embeds: [embed], components: [row] });
}

function createMainMenuEmbed(petDB) {
    const embed = new EmbedBuilder()
        .setTitle(config.embeds.titles.mainMenu)
        .setDescription(config.embeds.descriptions.mainMenu)
        .setColor(config.colors.primary)
        .setThumbnail(config.thumbs.mainMenu)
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

    return embed;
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

module.exports = { sendAdoptionBoard, createMainMenuEmbed, createMainMenuButtons };