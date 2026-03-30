const fs = require('fs');
const path = require('path');

class PetDatabase {
    constructor() {
        this.animalsPath = path.join(__dirname, 'pets.json');
        this.userPetsPath = path.join(__dirname, 'userPets.json');
        this.animals = this.loadAnimals();
        this.userPets = this.loadUserPets();
    }

    // 載入動物種類資料
    loadAnimals() {
        try {
            const rawData = fs.readFileSync(this.animalsPath, 'utf8');
            return JSON.parse(rawData);
        } catch (error) {
            console.error('❌ 載入動物資料失敗:', error);
            return {
                animals: [],
                settings: {},
                statistics: {}
            };
        }
    }

    // 載入用戶寵物資料
    loadUserPets() {
        try {
            const rawData = fs.readFileSync(this.userPetsPath, 'utf8');
            return JSON.parse(rawData);
        } catch (error) {
            console.error('❌ 載入用戶寵物資料失敗:', error);
            return {
                userPets: [],
                statistics: {
                    totalAdoptions: 0,
                    activePets: 0
                }
            };
        }
    }

    // 儲存用戶寵物資料
    saveUserPets() {
        try {
            fs.writeFileSync(this.userPetsPath, JSON.stringify(this.userPets, null, 2), 'utf8');
            return true;
        } catch (error) {
            console.error('❌ 儲存用戶寵物資料失敗:', error);
            return false;
        }
    }

    // 隨機獲取4種動物
    getRandomAnimals(count = 4) {
        const allAnimals = [...this.animals.animals];
        const shuffled = allAnimals.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    // 根據 ID 獲取動物資料
    getAnimalById(animalId) {
        return this.animals.animals.find(a => a.id === animalId);
    }

    // 檢查用戶是否已經有寵物
    hasUserPet(userId) {
        return this.userPets.userPets.some(pet => pet.userId === userId);
    }

    // 獲取用戶的寵物
    getUserPet(userId) {
        return this.userPets.userPets.find(pet => pet.userId === userId);
    }

    // 領養寵物
    adoptPet(userId, animalType, petName) {
        // 檢查是否已經有寵物
        if (this.hasUserPet(userId)) {
            return { success: false, reason: 'already_have_pet' };
        }

        const animal = this.getAnimalById(animalType);
        if (!animal) {
            return { success: false, reason: 'invalid_animal' };
        }

        // 創建新寵物
        const newPet = {
            userId: userId,
            petId: `user_pet_${Date.now()}`,
            animalType: animal.id,
            animalName: animal.name,
            petName: petName || animal.defaultName,
            emoji: animal.emoji,
            adoptedAt: new Date().toISOString(),
            lastFedAt: new Date().toISOString(),
            happiness: 100,
            hunger: 0,
            level: 1,
            exp: 0
        };

        this.userPets.userPets.push(newPet);
        this.userPets.statistics.totalAdoptions++;
        this.userPets.statistics.activePets++;

        this.saveUserPets();
        return { success: true, pet: newPet };
    }

    // 餵食寵物
    feedPet(userId) {
        const pet = this.getUserPet(userId);
        if (!pet) return { success: false, reason: 'no_pet' };

        const now = new Date();
        const lastFed = new Date(pet.lastFedAt);
        const hoursSinceLastFed = (now - lastFed) / (1000 * 60 * 60);

        // 降低飢餓度
        pet.hunger = Math.max(0, pet.hunger - 20);
        
        // 增加快樂度
        pet.happiness = Math.min(100, pet.happiness + 10);
        
        // 增加經驗值
        pet.exp += 10;
        
        // 檢查升級
        let leveledUp = false;
        if (pet.exp >= pet.level * 100) {
            pet.level++;
            pet.exp = 0;
            leveledUp = true;
        }
        
        pet.lastFedAt = now.toISOString();
        this.saveUserPets();

        return { 
            success: true, 
            pet, 
            leveledUp,
            hungerReduced: 20,
            happinessIncreased: 10,
            expGained: 10
        };
    }

    // 玩耍
    playWithPet(userId) {
        const pet = this.getUserPet(userId);
        if (!pet) return { success: false, reason: 'no_pet' };

        // 增加快樂度
        pet.happiness = Math.min(100, pet.happiness + 15);
        
        // 增加一點飢餓度
        pet.hunger = Math.min(100, pet.hunger + 5);
        
        // 增加經驗值
        pet.exp += 15;
        
        let leveledUp = false;
        if (pet.exp >= pet.level * 100) {
            pet.level++;
            pet.exp = 0;
            leveledUp = true;
        }
        
        this.saveUserPets();

        return { 
            success: true, 
            pet, 
            leveledUp,
            happinessIncreased: 15,
            hungerIncreased: 5,
            expGained: 15
        };
    }

    // 獲取寵物狀態
    getPetStatus(userId) {
        const pet = this.getUserPet(userId);
        if (!pet) return null;

        // 計算狀態描述
        let happinessStatus = '';
        if (pet.happiness >= 80) happinessStatus = '😊 非常快樂';
        else if (pet.happiness >= 50) happinessStatus = '🙂 開心';
        else if (pet.happiness >= 20) happinessStatus = '😐 普通';
        else happinessStatus = '😢 不開心';

        let hungerStatus = '';
        if (pet.hunger <= 20) hungerStatus = '🍽️ 吃飽了';
        else if (pet.hunger <= 50) hungerStatus = '😋 有點餓';
        else if (pet.hunger <= 80) hungerStatus = '😫 很餓';
        else hungerStatus = '💀 快餓死了';

        return {
            pet,
            happinessStatus,
            hungerStatus,
            nextLevelExp: pet.level * 100 - pet.exp
        };
    }

    // 重命名寵物
    renamePet(userId, newName) {
        const pet = this.getUserPet(userId);
        if (!pet) return { success: false, reason: 'no_pet' };

        pet.petName = newName;
        this.saveUserPets();
        return { success: true, pet };
    }

    // 獲取統計資料
    getStatistics() {
        return {
            totalAdoptions: this.userPets.statistics.totalAdoptions,
            activePets: this.userPets.statistics.activePets,
            availableAnimals: this.animals.animals.length
        };
    }

    debugPrint() {
        console.log('=== 寵物系統除錯 ===');
        console.log('動物種類數:', this.animals.animals.length);
        console.log('活躍寵物數:', this.userPets.statistics.activePets);
        console.log('總領養數:', this.userPets.statistics.totalAdoptions);
        console.log('用戶寵物:', this.userPets.userPets.map(p => ({ 
            user: p.userId, 
            pet: p.petName,
            level: p.level
        })));
        console.log('===================');
    }
}

const petDB = new PetDatabase();
module.exports = petDB;