// chatbot.js - Phiên bản nâng cao, tương thích với cấu trúc dữ liệu mới

class Chatbot {
    constructor() {
        this.messagesContainer = document.getElementById('chatbot-messages');
        this.inputField = document.getElementById('chatbot-input');
        this.sendButton = document.getElementById('chatbot-send');
        this.chatBox = document.getElementById('chatbot-box');
        this.chatButton = document.getElementById('chatbot-button');
        this.closeButton = document.getElementById('chatbot-close');
        
        // Lịch sử hội thoại (để giữ ngữ cảnh)
        this.conversationHistory = [];
        
        // Chuẩn bị dữ liệu từ window (đã được khai báo trong data.js)
        this.prepareData();
        
        // Từ khóa và intent mapping
        this.intents = {
            greeting: ['xin chào', 'chào', 'hello', 'hi', 'hey', 'chao', 'alo', 'chào bạn'],
            farewell: ['tạm biệt', 'bye', 'goodbye', 'hẹn gặp lại', 'bye bye', 'tạm biệt bạn'],
            thank: ['cảm ơn', 'thanks', 'thank you', 'cám ơn', 'cảm ơn bạn'],
            ask_food: ['món ăn', 'món ngon', 'ăn gì', 'đồ ăn', 'food', 'món', 'món chính'],
            ask_drink: ['đồ uống', 'uống gì', 'drink', 'nước', 'thức uống', 'đồ uống ngon'],
            ask_recipe: ['cách làm', 'công thức', 'hướng dẫn', 'làm thế nào', 'recipe', 'cách nấu', 'cách pha'],
            ask_ingredient: ['nguyên liệu', 'cần những gì', 'thành phần', 'ingredient', 'nguyên liệu cần'],
            ask_suggestion: ['gợi ý', 'đề xuất', 'nên ăn gì', 'nên uống gì', 'suggest', 'giới thiệu'],
            ask_healthy: ['ăn lành', 'healthy', 'tốt cho sức khỏe', 'dinh dưỡng', 'ít calo', 'lành mạnh'],
            ask_vietnamese: ['món việt', 'ẩm thực việt', 'việt nam', 'phở', 'bún chả', 'món việt nam'],
            ask_category: ['danh mục', 'chủ đề', 'loại món', 'phân loại']
        };
        
        this.init();
    }
    
    // Chuẩn bị dữ liệu từ window.foodData và window.drinkData
    prepareData() {
        // Chuyển đổi cấu trúc phân cấp thành mảng phẳng để dễ tìm kiếm
        this.foods = [];
        this.drinks = [];
        this.allItems = []; // Gộp chung tất cả item (có type để phân biệt)
        
        // Xử lý foodData
        if (window.foodData) {
            Object.keys(window.foodData).forEach(catKey => {
                const category = window.foodData[catKey];
                if (category.subcategories) {
                    category.subcategories.forEach(sub => {
                        if (sub.items) {
                            sub.items.forEach(item => {
                                // Thêm thông tin category để tiện hiển thị
                                item.categoryType = 'food';
                                item.mainCategory = catKey;
                                item.mainCategoryName = category.title || '';
                                item.subCategoryName = sub.name || '';
                                this.foods.push(item);
                                this.allItems.push(item);
                            });
                        }
                    });
                }
            });
        }
        
        // Xử lý drinkData
        if (window.drinkData) {
            Object.keys(window.drinkData).forEach(catKey => {
                const category = window.drinkData[catKey];
                if (category.subcategories) {
                    category.subcategories.forEach(sub => {
                        if (sub.items) {
                            sub.items.forEach(item => {
                                item.categoryType = 'drink';
                                item.mainCategory = catKey;
                                item.mainCategoryName = category.title || '';
                                item.subCategoryName = sub.name || '';
                                this.drinks.push(item);
                                this.allItems.push(item);
                            });
                        }
                    });
                }
            });
        }
        
        console.log(`✅ Chatbot data prepared: ${this.foods.length} foods, ${this.drinks.length} drinks`);
    }
    
    init() {
        // Sự kiện gửi tin nhắn
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        
        // Mở/đóng chatbox
        this.chatButton.addEventListener('click', () => this.toggleChat());
        this.closeButton.addEventListener('click', () => this.closeChat());
        
        // Thêm tin nhắn chào mừng ban đầu (nếu chưa có)
        if (this.messagesContainer.children.length === 0) {
            this.addBotMessage('Xin chào! Tôi là trợ lý ẩm thực AI của Food&Drink Hub. Bạn cần tư vấn gì về món ăn, đồ uống hay công thức?');
        }
    }
    
    toggleChat() {
        this.chatBox.classList.toggle('open');
        if (this.chatBox.classList.contains('open')) {
            this.inputField.focus();
        }
    }
    
    closeChat() {
        this.chatBox.classList.remove('open');
    }
    
    sendMessage() {
        const text = this.inputField.value.trim();
        if (text === '') return;
        
        this.addUserMessage(text);
        this.inputField.value = '';
        
        // Xử lý phản hồi
        this.processMessage(text);
    }
    
    addUserMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        messageDiv.innerHTML = `<div class="message-content">${this.escapeHtml(text)}</div>`;
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        this.conversationHistory.push({ role: 'user', content: text });
    }
    
    addBotMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        messageDiv.innerHTML = `<div class="message-content">${this.escapeHtml(text)}</div>`;
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        this.conversationHistory.push({ role: 'bot', content: text });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
    
    // Xác định intent từ câu hỏi
    detectIntent(message) {
        const lowerMsg = message.toLowerCase();
        for (const [intent, keywords] of Object.entries(this.intents)) {
            if (keywords.some(keyword => lowerMsg.includes(keyword))) {
                return intent;
            }
        }
        return 'unknown';
    }
    
    // Trích xuất tên món ăn từ câu hỏi (tìm trong danh sách foods)
    extractFoodName(message) {
        const lowerMsg = message.toLowerCase();
        // Tìm item đầu tiên có tên xuất hiện trong message
        return this.foods.find(food => lowerMsg.includes(food.name.toLowerCase()));
    }
    
    // Trích xuất tên đồ uống
    extractDrinkName(message) {
        const lowerMsg = message.toLowerCase();
        return this.drinks.find(drink => lowerMsg.includes(drink.name.toLowerCase()));
    }
    
    // Tìm kiếm mờ: nếu không tìm thấy chính xác, thử tìm item có tên gần giống (chứa từ khóa)
    fuzzySearch(message) {
        const lowerMsg = message.toLowerCase();
        const words = lowerMsg.split(/\s+/).filter(w => w.length > 2);
        
        // Tìm trong tất cả items
        const matches = this.allItems.filter(item => {
            const itemName = item.name.toLowerCase();
            // Kiểm tra nếu itemName chứa bất kỳ từ nào trong câu hỏi hoặc ngược lại
            return words.some(word => itemName.includes(word)) || words.some(word => word.includes(itemName));
        });
        
        return matches.slice(0, 3); // Trả về tối đa 3 kết quả
    }
    
    // Lấy danh sách tên các món trong một category
    getItemsByCategory(categoryType, mainCategory = null, subCategory = null) {
        let items = categoryType === 'food' ? this.foods : this.drinks;
        if (mainCategory) {
            items = items.filter(item => item.mainCategory === mainCategory);
        }
        if (subCategory) {
            items = items.filter(item => item.subCategoryName === subCategory);
        }
        return items;
    }
    
    // Xử lý tin nhắn và sinh phản hồi
    processMessage(message) {
        const intent = this.detectIntent(message);
        const food = this.extractFoodName(message);
        const drink = this.extractDrinkName(message);
        
        // Ưu tiên nếu có tên món cụ thể
        if (food) {
            this.handleFoodQuery(food, message);
            return;
        }
        if (drink) {
            this.handleDrinkQuery(drink, message);
            return;
        }
        
        // Xử lý theo intent
        switch (intent) {
            case 'greeting':
                this.addBotMessage('Chào bạn! Rất vui được giúp đỡ. Bạn muốn tìm hiểu về món ăn hay đồ uống?');
                break;
            case 'farewell':
                this.addBotMessage('Tạm biệt! Hẹn gặp lại bạn. Chúc bạn ngon miệng!');
                break;
            case 'thank':
                this.addBotMessage('Không có gì ạ! Nếu cần thêm thông tin, cứ hỏi tôi nhé.');
                break;
            case 'ask_food':
                this.addBotMessage('Chúng tôi có rất nhiều món ngon thuộc các chủ đề: Món Ngon Thượng Hạng, Ăn Lành Sống Khoẻ, Tinh Hoa Việt Nam. Bạn muốn khám phá chủ đề nào?');
                break;
            case 'ask_drink':
                this.addBotMessage('Đồ uống của chúng tôi gồm Đồ Uống Lành Mạnh và Cocktail & Mocktail. Bạn quan tâm loại nào?');
                break;
            case 'ask_recipe':
                this.addBotMessage('Bạn muốn công thức món nào? Vui lòng nói tên cụ thể (ví dụ: "cách làm phở").');
                break;
            case 'ask_ingredient':
                this.addBotMessage('Bạn cần nguyên liệu cho món gì? Hãy cho tôi biết tên món.');
                break;
            case 'ask_suggestion':
                this.addBotMessage('Bạn thích ăn mặn hay ngọt? Món Á hay Âu? Tôi sẽ gợi ý cho bạn.');
                break;
            case 'ask_healthy':
                this.addBotMessage('Các món lành mạnh: salad, ức gà áp chảo, sinh tố bơ, Buddha Bowl... Bạn muốn công thức cụ thể không?');
                break;
            case 'ask_vietnamese':
                this.addBotMessage('Ẩm thực Việt Nam có phở, bún chả, bánh mì, gỏi cuốn, bánh xèo... Bạn thích món nào?');
                break;
            case 'ask_category':
                this.addBotMessage('Danh mục món ăn: Món Ngon, Ăn Lành, Ẩm Thực Việt. Đồ uống: Healthy, Cocktail. Bạn muốn xem danh mục nào?');
                break;
            default:
                // Thử tìm kiếm mờ
                const fuzzyMatches = this.fuzzySearch(message);
                if (fuzzyMatches.length > 0) {
                    const names = fuzzyMatches.map(item => item.name).join(', ');
                    this.addBotMessage(`Có phải bạn muốn hỏi về: ${names}? Hãy nói rõ tên để tôi giúp chi tiết hơn.`);
                } else {
                    this.addBotMessage('Xin lỗi, tôi chưa hiểu ý bạn. Bạn có thể hỏi về món ăn, đồ uống, công thức hoặc yêu cầu gợi ý.');
                }
        }
    }
    
    handleFoodQuery(food, message) {
        const lowerMsg = message.toLowerCase();
        if (lowerMsg.includes('cách làm') || lowerMsg.includes('công thức') || lowerMsg.includes('hướng dẫn')) {
            // Trả về công thức
            let reply = `**${food.name}**\n\n`;
            if (food.ingredients && food.ingredients.length > 0) {
                reply += `*Nguyên liệu:*\n`;
                food.ingredients.forEach(ing => {
                    reply += `- ${ing.name}: ${ing.amount}\n`;
                });
            }
            if (food.steps && food.steps.length > 0) {
                reply += `\n*Các bước thực hiện:*\n`;
                food.steps.forEach((step, index) => {
                    reply += `${index+1}. ${step}\n`;
                });
            }
            if (food.tips) {
                reply += `\n*Mẹo nhỏ:* ${food.tips}`;
            }
            this.addBotMessage(reply);
        } else if (lowerMsg.includes('nguyên liệu')) {
            if (food.ingredients && food.ingredients.length > 0) {
                let reply = `Nguyên liệu cho món ${food.name}:\n`;
                food.ingredients.forEach(ing => {
                    reply += `- ${ing.name}: ${ing.amount}\n`;
                });
                this.addBotMessage(reply);
            } else {
                this.addBotMessage(`Món ${food.name} chưa có thông tin nguyên liệu.`);
            }
        } else {
            // Mặc định: giới thiệu món
            let reply = `**${food.name}**\n\n`;
            if (food.description) reply += `${food.description}\n\n`;
            if (food.story) reply += `📖 *Câu chuyện:* ${food.story}\n\n`;
            reply += `⏱️ Thời gian: ${food.prepTime || 'Chưa rõ'} | Độ khó: ${food.difficulty || 'Chưa rõ'} | Đánh giá: ${food.rating || '?'}⭐\n`;
            reply += `Bạn muốn biết cách làm hay nguyên liệu?`;
            this.addBotMessage(reply);
        }
    }
    
    handleDrinkQuery(drink, message) {
        const lowerMsg = message.toLowerCase();
        if (lowerMsg.includes('cách làm') || lowerMsg.includes('công thức') || lowerMsg.includes('hướng dẫn') || lowerMsg.includes('cách pha')) {
            let reply = `**${drink.name}**\n\n`;
            if (drink.ingredients && drink.ingredients.length > 0) {
                reply += `*Nguyên liệu:*\n`;
                drink.ingredients.forEach(ing => {
                    reply += `- ${ing.name}: ${ing.amount}\n`;
                });
            }
            if (drink.steps && drink.steps.length > 0) {
                reply += `\n*Các bước pha chế:*\n`;
                drink.steps.forEach((step, index) => {
                    reply += `${index+1}. ${step}\n`;
                });
            }
            if (drink.tips) {
                reply += `\n*Mẹo nhỏ:* ${drink.tips}`;
            }
            this.addBotMessage(reply);
        } else if (lowerMsg.includes('nguyên liệu')) {
            if (drink.ingredients && drink.ingredients.length > 0) {
                let reply = `Nguyên liệu pha ${drink.name}:\n`;
                drink.ingredients.forEach(ing => {
                    reply += `- ${ing.name}: ${ing.amount}\n`;
                });
                this.addBotMessage(reply);
            } else {
                this.addBotMessage(`Đồ uống ${drink.name} chưa có thông tin nguyên liệu.`);
            }
        } else {
            let reply = `**${drink.name}**\n\n`;
            if (drink.description) reply += `${drink.description}\n\n`;
            if (drink.story) reply += `📖 *Câu chuyện:* ${drink.story}\n\n`;
            if (drink.benefits) reply += `🌿 *Lợi ích:* ${drink.benefits}\n\n`;
            reply += `⏱️ Thời gian: ${drink.prepTime || 'Chưa rõ'} | Độ khó: ${drink.difficulty || 'Chưa rõ'} | Đánh giá: ${drink.rating || '?'}⭐\n`;
            if (drink.alcohol) reply += `🍸 Nồng độ: ${drink.alcohol}\n`;
            reply += `Bạn muốn biết cách pha chế hay nguyên liệu?`;
            this.addBotMessage(reply);
        }
    }
}

// Khởi tạo chatbot khi trang đã sẵn sàng
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new Chatbot();
});