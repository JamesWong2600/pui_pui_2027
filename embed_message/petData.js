let pets = [
    { id: 'cat1', name: '橘貓咪咪', type: '貓咪', age: '2歲', description: '愛撒嬌的橘貓，喜歡吃罐罐', image: 'https://example.com/cat1.jpg', status: 'available' },
    { id: 'dog1', name: '柴犬旺旺', type: '狗狗', age: '1歲', description: '活潑好動，喜歡玩飛盤', image: 'https://example.com/dog1.jpg', status: 'available' },
    { id: 'rabbit1', name: '垂耳兔球球', type: '兔子', age: '6個月', description: '溫馴可愛，喜歡吃紅蘿蔔', image: 'https://example.com/rabbit1.jpg', status: 'available' },
    { id: 'cat2', name: '虎斑小虎', type: '貓咪', age: '3歲', description: '獨立穩重，喜歡安靜環境', image: 'https://example.com/cat2.jpg', status: 'available' }
];

// 記錄領養紀錄 (用戶ID -> 領養的寵物)
let adoptions = new Map();

// 匯出函數 - 獲取所有寵物
function getPets() {
    return pets;
}

// 匯出函數 - 獲取可領養的寵物
function getAvailablePets() {
    return pets.filter(p => p.status === 'available');
}

// 匯出函數 - 獲取已領養的寵物
function getAdoptedPets() {
    return pets.filter(p => p.status === 'adopted');
}

// 匯出函數 - 根據ID獲取寵物
function getPetById(petId) {
    return pets.find(p => p.id === petId);
}

// 匯出函數 - 領養寵物
function adoptPet(petId, userId, pet) {
    const targetPet = pet || getPetById(petId);
    if (targetPet && targetPet.status === 'available') {
        targetPet.status = 'adopted';
        adoptions.set(userId, targetPet);
        return true;
    }
    return false;
}

// 匯出函數 - 檢查用戶是否已領養
function hasUserAdopted(userId) {
    return adoptions.has(userId);
}

// 匯出函數 - 獲取用戶領養的寵物
function getUserAdoptedPet(userId) {
    return adoptions.get(userId);
}

// 匯出函數 - 獲取可領養數量
function getAvailableCount() {
    return pets.filter(p => p.status === 'available').length;
}

// 匯出函數 - 獲取已領養數量
function getAdoptedCount() {
    return pets.filter(p => p.status === 'adopted').length;
}

// 匯出函數 - 添加新寵物
function addPet(pet) {
    pets.push(pet);
}

// 匯出函數 - 移除寵物
function removePet(petId) {
    const index = pets.findIndex(p => p.id === petId);
    if (index !== -1) {
        pets.splice(index, 1);
        return true;
    }
    return false;
}

module.exports = {
    pets,
    adoptions,
    getPets,
    getAvailablePets,
    getAdoptedPets,
    getPetById,
    adoptPet,
    hasUserAdopted,
    getUserAdoptedPet,
    getAvailableCount,
    getAdoptedCount,
    addPet,
    removePet
};