// app.js - Tích hợp đầy đủ với data.js
class FoodDrinkHubApp {
    constructor() {
        this.currentPage = 'home';
        this.currentFoodTab = 'delicious';
        this.currentDrinkTab = 'healthy';
        this.favorites = new Set();
        this.searchHistory = [];
        this.selectedRecipe = null;
        
        // Tham chiếu đến dữ liệu
        this.foodData = window.foodData || {};
        this.drinkData = window.drinkData || {};
        
        // Thêm ảnh vào dữ liệu
        this.addImagesToData();
        
        this.allItems = this.getAllItemsForSearch();
        
        this.init();
    }
    // Trong class FoodDrinkHubApp

showSearchResultsModal(query, results) {
    // Tạo modal cho kết quả tìm kiếm
    const modalId = 'search-results-modal';
    let modal = document.getElementById(modalId);
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 900px;">
                <button class="modal-close">&times;</button>
                <div class="modal-header">
                    <h2>Kết quả tìm kiếm: "${query}"</h2>
                    <div class="search-stats">
                        <i class="fas fa-chart-bar"></i>
                        <span>Tìm thấy ${results.length} kết quả</span>
                    </div>
                </div>
                <div class="modal-body">
                    <div class="search-results-container" id="search-results-container">
                        <!-- Kết quả sẽ được thêm ở đây -->
                    </div>
                </div>
                <div class="modal-footer">
                    <div class="search-filters">
                        <h4><i class="fas fa-filter"></i> Lọc kết quả:</h4>
                        <div class="filter-buttons">
                            <button class="filter-btn active" data-filter="all">Tất cả</button>
                            <button class="filter-btn" data-filter="food">Món ăn</button>
                            <button class="filter-btn" data-filter="drink">Đồ uống</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Thêm sự kiện đóng modal
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('show');
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    }
    
    // Hiển thị kết quả
    const container = modal.querySelector('#search-results-container');
    container.innerHTML = results.map(item => `
        <div class="search-result-card" data-id="${item.id}" data-type="${item.type}">
            <div class="result-image">
                ${item.imageUrl ? 
                    `<img src="${item.imageUrl}" alt="${item.name}" 
                         onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">` :
                    `<div class="result-icon">
                        <i class="${this.getItemIcon(item)}"></i>
                     </div>`
                }
            </div>
            <div class="result-info">
                <h3>${item.name}</h3>
                <p class="result-description">${item.description}</p>
                <div class="result-meta">
                    <span class="result-type">${item.type === 'food' ? '🍕 Món ăn' : '🍹 Đồ uống'}</span>
                    <span class="result-category">${this.getCategoryName(item.mainCategory, item.type)}</span>
                    <span class="result-price">${item.price}</span>
                    <span class="result-rating">${this.generateStars(item.rating)} ${item.rating}</span>
                </div>
                <button class="btn btn-sm view-result-btn" data-id="${item.id}" data-type="${item.type}">
                    <i class="fas fa-play-circle"></i> Xem chi tiết
                </button>
            </div>
        </div>
    `).join('');
    
    // Thêm sự kiện cho các nút xem chi tiết
    container.querySelectorAll('.view-result-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            const type = btn.dataset.type;
            this.showRecipeModal(id, type);
            modal.classList.remove('show');
        });
    });
    
    // Thêm sự kiện cho toàn bộ card
    container.querySelectorAll('.search-result-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.view-result-btn')) {
                const id = parseInt(card.dataset.id);
                const type = card.dataset.type;
                this.showRecipeModal(id, type);
                modal.classList.remove('show');
            }
        });
    });
    
    // Thêm chức năng lọc
    const filterButtons = modal.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Cập nhật nút active
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.dataset.filter;
            let filteredResults = results;
            
            if (filter !== 'all') {
                filteredResults = results.filter(item => item.type === filter);
            }
            
            // Cập nhật số lượng kết quả
            modal.querySelector('.search-stats span').textContent = 
                `Tìm thấy ${filteredResults.length} kết quả`;
            
            // Cập nhật danh sách hiển thị
            container.innerHTML = filteredResults.map(item => `
                <div class="search-result-card" data-id="${item.id}" data-type="${item.type}">
                    <div class="result-image">
                        ${item.imageUrl ? 
                            `<img src="${item.imageUrl}" alt="${item.name}" 
                                 onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">` :
                            `<div class="result-icon">
                                <i class="${this.getItemIcon(item)}"></i>
                             </div>`
                        }
                    </div>
                    <div class="result-info">
                        <h3>${item.name}</h3>
                        <p class="result-description">${item.description}</p>
                        <div class="result-meta">
                            <span class="result-type">${item.type === 'food' ? '🍕 Món ăn' : '🍹 Đồ uống'}</span>
                            <span class="result-category">${this.getCategoryName(item.mainCategory, item.type)}</span>
                            <span class="result-price">${item.price}</span>
                            <span class="result-rating">${this.generateStars(item.rating)} ${item.rating}</span>
                        </div>
                        <button class="btn btn-sm view-result-btn" data-id="${item.id}" data-type="${item.type}">
                            <i class="fas fa-play-circle"></i> Xem chi tiết
                        </button>
                    </div>
                </div>
            `).join('');
            
            // Gắn lại sự kiện
            container.querySelectorAll('.view-result-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const id = parseInt(btn.dataset.id);
                    const type = btn.dataset.type;
                    this.showRecipeModal(id, type);
                    modal.classList.remove('show');
                });
            });
            
            container.querySelectorAll('.search-result-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (!e.target.closest('.view-result-btn')) {
                        const id = parseInt(card.dataset.id);
                        const type = card.dataset.type;
                        this.showRecipeModal(id, type);
                        modal.classList.remove('show');
                    }
                });
            });
        });
    });
    
    // Hiển thị modal
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Cập nhật phương thức searchItems để tìm kiếm toàn diện hơn
searchItems(query) {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return this.allItems.filter(item => {
        // Tìm trong tên
        if (item.name.toLowerCase().includes(lowerQuery)) return true;
        
        // Tìm trong mô tả
        if (item.description.toLowerCase().includes(lowerQuery)) return true;
        
        // Tìm trong câu chuyện (nếu có)
        if (item.story && item.story.toLowerCase().includes(lowerQuery)) return true;
        
        // Tìm trong lợi ích (nếu có)
        if (item.benefits && item.benefits.toLowerCase().includes(lowerQuery)) return true;
        
        // Tìm trong mẹo (nếu có)
        if (item.tips && item.tips.toLowerCase().includes(lowerQuery)) return true;
        
        // Tìm trong nguyên liệu
        if (item.ingredients && item.ingredients.some(ing => 
            ing.name.toLowerCase().includes(lowerQuery))) return true;
        
        return false;
    });
}
    
    // ===== URL UNSPLASH CHO FOOD DATA =====
    foodImageUrls = {
        1: "https://images.unsplash.com/photo-1513104890138-7c749659a591", // Pizza Margherita
        2: "https://images.unsplash.com/photo-1546549032-9571cd6b27df",    // Spaghetti Carbonara
        3: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351", // Sushi Nigiri
        4: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624", // Ramen
        5: "https://images.unsplash.com/photo-1600891964092-4316c288032e", // Steak Ribeye
        6: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd", // Burger
        7: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd", // Buddha Bowl
        8: "https://images.unsplash.com/photo-1540420773420-3366772f4999", // Salad Cá Ngừ
        9: "https://images.unsplash.com/photo-1505253668822-42074d58a7c6", // Overnight Oats
        10: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd", // Curry Đậu Hũ
        11: "https://images.unsplash.com/photo-1547592166-23ac45744acd", // Súp Bí Đỏ
        12: "https://images.unsplash.com/photo-1563245372-f21724e3856d", // Phở Bò
        13: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90", // Bún Chả
        14: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8", // Cơm Tấm
        15: "https://images.unsplash.com/photo-1465014925804-7b9ede58d0d7", // Gỏi Cuốn
        16: "https://images.unsplash.com/photo-1556905200-2c6a4c91e8e2", // Gỏi Đu Đủ
        17: "https://images.unsplash.com/photo-1565809226021-7e00252d9e06", // Bánh Xèo
    };

    // ===== URL UNSPLASH CHO DRINK DATA =====
    drinkImageUrls = {
        1: "https://images.unsplash.com/photo-162150628937-a8e4df240d0b", // Cam Cà Rốt
        2: "https://images.unsplash.com/photo-1568702840917-75ba1d32ff6c", // Dưa Hấu Bạc Hà
        3: "https://images.unsplash.com/photo-1502741224143-90386d7f8c82", // Cần Tây Táo
        4: "https://images.unsplash.com/photo-1505253668822-42074d58a7c6", // Smoothie Bơ Chuối
        5: "https://images.unsplash.com/photo-1502741224143-90386d7f8c82", // Smoothie Rau Xanh
        6: "https://images.unsplash.com/photo-1560512823-829485b8bf24", // Trà Gừng
        7: "https://images.unsplash.com/photo-1560512823-829485b8bf24", // Trà Atiso
        8: "https://images.unsplash.com/photo-1563636619-e9143da7973b", // Sữa Hạnh Nhân
        9: "https://images.unsplash.com/photo-1563636619-e9143da7973b", // Sữa Đậu Nành
        10: "https://images.unsplash.com/photo-1544145945-f90425340c7e", // Mojito
        11: "https://images.unsplash.com/photo-1514362545857-8f5c9c6b8c2b", // Margarita
        12: "https://images.unsplash.com/photo-1532131146864-8b0c5c5c8c9c", // Old Fashioned
        13: "https://images.unsplash.com/photo-1541546008955-6d5ae5c5f5c7", // Japanese Slipper
        14: "https://images.unsplash.com/photo-1514362545857-8f5c9c6b8c2b", // French Martini
        15: "https://images.unsplash.com/photo-1541546008955-6d5ae5c5f5c7", // Red Sangria
        16: "https://images.unsplash.com/photo-1514362545857-8f5c9c6b8c2b", // Pina Colada
        17: "https://images.unsplash.com/photo-1514362545857-8f5c9c6b8c2b", // Mai Tai
        18: "https://images.unsplash.com/photo-1541546008955-6d5ae5c5f5c7", // Virgin Mojito
        19: "https://images.unsplash.com/photo-1551024709-8f23befc6f87", // Berry Fizz
    };
    
    // ===== HÀM THÊM ẢNH VÀO DỮ LIỆU =====
    addImagesToData() {
        console.log('🖼️ Đang thêm ảnh vào các món...');
        
        // Thêm ảnh cho food items
        Object.keys(this.foodData).forEach(category => {
            this.foodData[category].subcategories.forEach(subcategory => {
                subcategory.items.forEach(item => {
                    if (this.foodImageUrls[item.id]) {
                        item.imageUrl = this.foodImageUrls[item.id];
                    } else {
                        // Ảnh mặc định nếu không tìm thấy
                        item.imageUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";
                    }
                });
            });
        });
        
        // Thêm ảnh cho drink items
        Object.keys(this.drinkData).forEach(category => {
            this.drinkData[category].subcategories.forEach(subcategory => {
                subcategory.items.forEach(item => {
                    if (this.drinkImageUrls[item.id]) {
                        item.imageUrl = this.drinkImageUrls[item.id];
                    } else {
                        // Ảnh mặc định nếu không tìm thấy
                        item.imageUrl = "https://images.unsplash.com/photo-1551024709-8f23befc6f87?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";
                    }
                });
            });
        });
        
        console.log('✅ Đã thêm ảnh cho tất cả món!');
    }
    
    init() {
        this.initNavigation();
        this.initTheme();
        this.initLanguage();
        this.initSearch();
        this.initTabs();
        this.initButtons();
        this.initModal();
        
        // Tải dữ liệu ngay khi khởi động
        this.loadFoodContent();
        this.loadDrinkContent();
        this.loadFromStorage();
        
        // Khởi tạo notifications
        this.initNotifications();
    }
    
    // ===== LẤY TẤT CẢ ITEMS CHO TÌM KIẾM =====
    getAllItemsForSearch() {
        const allItems = [];
        
        // Food items
        Object.keys(this.foodData).forEach(category => {
            if (this.foodData[category] && this.foodData[category].subcategories) {
                this.foodData[category].subcategories.forEach(subcategory => {
                    if (subcategory.items) {
                        subcategory.items.forEach(item => {
                            allItems.push({
                                ...item,
                                type: 'food',
                                mainCategory: category,
                                subCategory: subcategory.id,
                                categoryName: this.foodData[category].title,
                                subCategoryName: subcategory.name
                            });
                        });
                    }
                });
            }
        });
        
        // Drink items
        Object.keys(this.drinkData).forEach(category => {
            if (this.drinkData[category] && this.drinkData[category].subcategories) {
                this.drinkData[category].subcategories.forEach(subcategory => {
                    if (subcategory.items) {
                        subcategory.items.forEach(item => {
                            allItems.push({
                                ...item,
                                type: 'drink',
                                mainCategory: category,
                                subCategory: subcategory.id,
                                categoryName: this.drinkData[category].title,
                                subCategoryName: subcategory.name
                            });
                        });
                    }
                });
            }
        });
        
        return allItems;
    }
    
    // ===== NAVIGATION =====
    initNavigation() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.showPage(page);
                
                document.querySelectorAll('.nav-link').forEach(item => {
                    item.classList.remove('active');
                });
                e.currentTarget.classList.add('active');
            });
        });
        
        // Back buttons
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page || 'home';
                this.showPage(page);
                
                document.querySelectorAll('.nav-link').forEach(item => {
                    item.classList.remove('active');
                    if (item.dataset.page === page) {
                        item.classList.add('active');
                    }
                });
            });
        });
        
        // Category cards
        document.querySelectorAll('.explore-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.currentTarget.dataset.target;
                this.showPage(target);
                
                document.querySelectorAll('.nav-link').forEach(item => {
                    item.classList.remove('active');
                    if (item.dataset.page === target) {
                        item.classList.add('active');
                    }
                });
            });
        });
        
        // Guide button
        const guideBtn = document.querySelector('.guide-btn');
        if (guideBtn) {
            guideBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPage('tutorial');
                document.querySelectorAll('.nav-link').forEach(item => {
                    item.classList.remove('active');
                    if (item.dataset.page === 'tutorial') {
                        item.classList.add('active');
                    }
                });
            });
        }
    }
    
    showPage(pageName) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        const page = document.getElementById(`${pageName}-page`);
        if (page) {
            page.classList.add('active');
            this.currentPage = pageName;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Ẩn suggestions search nếu đang mở
            const suggestions = document.getElementById('search-suggestions');
            if (suggestions) suggestions.classList.remove('show');
            
            // Load nội dung cho trang cụ thể
            if (pageName === 'food') {
                this.loadFoodContent();
            } else if (pageName === 'drink') {
                this.loadDrinkContent();
            }
        }
    }
    
    // ===== THEME =====
    initTheme() {
        const themeBtn = document.getElementById('theme-btn');
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            this.enableDarkMode();
        }
        
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                if (document.body.classList.contains('dark-mode')) {
                    this.disableDarkMode();
                } else {
                    this.enableDarkMode();
                }
            });
        }
        
        // Theme toggle trong navbar
        const navbarThemeBtn = document.querySelector('.theme-toggle button');
        if (navbarThemeBtn && navbarThemeBtn !== themeBtn) {
            navbarThemeBtn.addEventListener('click', () => {
                if (document.body.classList.contains('dark-mode')) {
                    this.disableDarkMode();
                } else {
                    this.enableDarkMode();
                }
            });
        }
    }
    
    enableDarkMode() {
        document.body.classList.remove('light-mode');
        document.body.classList.add('dark-mode');
        const darkModeCSS = document.getElementById('dark-mode-css');
        if (darkModeCSS) darkModeCSS.disabled = false;
        
        const themeBtn = document.getElementById('theme-btn');
        if (themeBtn) {
            const icon = themeBtn.querySelector('i');
            icon.className = 'fas fa-sun';
        }
        
        localStorage.setItem('theme', 'dark');
    }
    
    disableDarkMode() {
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        const darkModeCSS = document.getElementById('dark-mode-css');
        if (darkModeCSS) darkModeCSS.disabled = true;
        
        const themeBtn = document.getElementById('theme-btn');
        if (themeBtn) {
            const icon = themeBtn.querySelector('i');
            icon.className = 'fas fa-moon';
        }
        
        localStorage.setItem('theme', 'light');
    }
    
    // ===== LANGUAGE =====
    initLanguage() {
        const languageSelect = document.getElementById('language-select');
        
        if (languageSelect) {
            const savedLang = localStorage.getItem('language') || 'vi';
            languageSelect.value = savedLang;
            
            languageSelect.addEventListener('change', (e) => {
                const lang = e.target.value;
                this.changeLanguage(lang);
            });
        }
    }
    
    changeLanguage(lang) {
        console.log(`Changing language to: ${lang}`);
        
        // Cập nhật UI dựa trên ngôn ngữ
        const elements = document.querySelectorAll('[data-lang]');
        elements.forEach(el => {
            if (el.tagName === 'INPUT' && el.id === 'search-input') {
                const placeholders = {
                    'vi': 'Tìm công thức, nguyên liệu...',
                    'en': 'Search recipes, ingredients...',
                    'zh': '搜索食谱、食材...'
                };
                el.placeholder = placeholders[lang] || placeholders.vi;
            }
        });
        
        localStorage.setItem('language', lang);
    }
    
    // ===== SEARCH =====
    initSearch() {
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const searchBox = document.querySelector('.search-box');
        const searchSuggestions = document.getElementById('search-suggestions');
        
        if (searchInput) {
            searchInput.addEventListener('focus', () => {
                searchSuggestions.classList.add('show');
                this.showPopularSuggestions();
            });
            
            document.addEventListener('click', (e) => {
                if (!searchBox.contains(e.target)) {
                    searchSuggestions.classList.remove('show');
                }
            });
            
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                if (query.length > 0) {
                    this.showSearchSuggestions(query);
                } else {
                    this.showPopularSuggestions();
                }
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch(searchInput.value);
                    searchSuggestions.classList.remove('show');
                }
            });
            
            searchBtn.addEventListener('click', () => {
                this.performSearch(searchInput.value);
                searchSuggestions.classList.remove('show');
            });
            
            // Load suggestions ban đầu
            this.showPopularSuggestions();
        }
    }
    
    showPopularSuggestions() {
        const container = document.getElementById('search-suggestions');
        if (!container) return;
        
        // Lấy các món phổ biến từ data
        const popularItems = this.allItems.slice(0, 5).map(item => ({
            text: item.name,
            category: this.getCategoryName(item.mainCategory, item.type),
            icon: this.getItemIcon(item)
        }));
        
        container.innerHTML = popularItems.map(item => `
            <div class="suggestion-item" data-search="${item.text}">
                <i class="${item.icon}"></i>
                <div class="suggestion-text">${item.text}</div>
                <div class="suggestion-category">${item.category}</div>
            </div>
        `).join('');
        
        container.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                const searchText = item.dataset.search;
                document.getElementById('search-input').value = searchText;
                this.performSearch(searchText);
                container.classList.remove('show');
            });
        });
    }
    
    getCategoryName(category, type) {
        const categories = {
            'food': {
                'delicious': 'Món Ngon',
                'healthy': 'Ăn Lành',
                'vietnamese': 'Món Việt'
            },
            'drink': {
                'healthy': 'Đồ Uống Lành',
                'cocktails': 'Cocktail'
            }
        };
        return categories[type]?.[category] || category;
    }
    
    getItemIcon(item) {
        if (item.image && item.image.startsWith('fas fa-')) {
            return item.image;
        }
        
        // Fallback icons
        const icons = {
            'food': 'fas fa-utensils',
            'drink': 'fas fa-glass-cheers'
        };
        return icons[item.type] || 'fas fa-question';
    }
    
    showSearchSuggestions(query) {
        const container = document.getElementById('search-suggestions');
        if (!container) return;
        
        const results = this.searchItems(query);
        
        if (results.length > 0) {
            container.innerHTML = results.slice(0, 8).map(item => `
                <div class="suggestion-item" data-id="${item.id}" data-type="${item.type}">
                    <i class="${this.getItemIcon(item)}"></i>
                    <div class="suggestion-text">${item.name}</div>
                    <div class="suggestion-category">${this.getCategoryName(item.mainCategory, item.type)}</div>
                </div>
            `).join('');
            
            container.querySelectorAll('.suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    const id = parseInt(item.dataset.id);
                    const type = item.dataset.type;
                    this.showRecipeModal(id, type);
                    container.classList.remove('show');
                });
            });
        } else {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <p>Không tìm thấy kết quả cho "${query}"</p>
                </div>
            `;
        }
    }
    
    searchItems(query) {
        if (!query.trim()) return [];
        
        const lowerQuery = query.toLowerCase();
        return this.allItems.filter(item => 
            item.name.toLowerCase().includes(lowerQuery) ||
            item.description.toLowerCase().includes(lowerQuery) ||
            (item.story && item.story.toLowerCase().includes(lowerQuery))
        );
    }
    
    performSearch(query) {
        if (!query.trim()) return;
        
        const results = this.searchItems(query);
        
        if (results.length > 0) {
            // Hiển thị kết quả trong modal
            this.showSearchResults(query, results);
        } else {
            this.showNotification(`Không tìm thấy kết quả cho "${query}"`, 'info');
        }
        
        // Thêm vào lịch sử
        this.addToSearchHistory(query);
        
        // Xóa input
        document.getElementById('search-input').value = '';
    }
    
    addToSearchHistory(query) {
        if (!this.searchHistory.includes(query)) {
            this.searchHistory.unshift(query);
            if (this.searchHistory.length > 5) {
                this.searchHistory.pop();
            }
            localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
        }
    }
    
    // ===== TABS =====
    initTabs() {
        // Food page tabs
        document.querySelectorAll('#food-page [data-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabId = e.currentTarget.dataset.tab;
                this.switchFoodTab(tabId);
            });
        });
        
        // Drink page tabs
        document.querySelectorAll('#drink-page [data-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabId = e.currentTarget.dataset.tab;
                this.switchDrinkTab(tabId);
            });
        });
    }
    
    switchFoodTab(tabId) {
        this.currentFoodTab = tabId;
        
        // Update active tab button
        document.querySelectorAll('#food-page .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`#food-page [data-tab="${tabId}"]`).classList.add('active');
        
        // Show corresponding tab panel
        document.querySelectorAll('#food-page .tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabId}-tab`).classList.add('active');
        
        // Load tab content
        this.loadFoodTabContent(tabId);
    }
    
    switchDrinkTab(tabId) {
        this.currentDrinkTab = tabId;
        
        // Update active tab button
        document.querySelectorAll('#drink-page .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`#drink-page [data-tab="${tabId}"]`).classList.add('active');
        
        // Show corresponding tab panel
        document.querySelectorAll('#drink-page .tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabId}-tab`).classList.add('active');
        
        // Load tab content
        this.loadDrinkTabContent(tabId);
    }
    
    // ===== LOAD CONTENT =====
    loadFoodContent() {
        if (this.currentFoodTab) {
            this.loadFoodTabContent(this.currentFoodTab);
        }
    }
    
    loadDrinkContent() {
        if (this.currentDrinkTab) {
            this.loadDrinkTabContent(this.currentDrinkTab);
        }
    }
    
    loadFoodTabContent(tabId) {
        const container = document.getElementById(`${tabId}-foods`);
        if (!container) return;
        
        const categoryData = this.foodData[tabId];
        if (!categoryData) {
            container.innerHTML = '<p>Đang tải dữ liệu...</p>';
            return;
        }
        
        let html = '';
        
        // Duyệt qua từng subcategory
        categoryData.subcategories.forEach(subcategory => {
            html += `
                <div class="subcategory-section">
                    <h3><i class="${subcategory.icon}"></i> ${subcategory.name}</h3>
                    <div class="foods-grid">
                        ${subcategory.items.map(item => this.createFoodCardHTML(item)).join('')}
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        // Gắn sự kiện cho các card
        this.attachFoodCardEvents();
    }
    
    loadDrinkTabContent(tabId) {
        const containerId = tabId === 'healthy-drinks' ? 'healthy-drinks-tab' : 'cocktails-tab';
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const categoryData = this.drinkData[tabId === 'cocktails' ? 'cocktails' : 'healthy'];
        if (!categoryData) {
            container.innerHTML = '<p>Đang tải dữ liệu...</p>';
            return;
        }
        
        let html = '';
        
        if (tabId === 'healthy-drinks') {
            // Hiển thị theo category
            categoryData.subcategories.forEach(subcategory => {
                const gridId = subcategory.id === 'fresh-juice' ? 'fruit-juices' : 
                              subcategory.id === 'smoothie-bowl' ? 'smoothies' : subcategory.id;
                
                html += `
                    <div class="drink-category">
                        <h3><i class="${subcategory.icon}"></i> ${subcategory.name}</h3>
                        <p class="category-desc">${subcategory.items[0]?.benefits || ''}</p>
                        <div class="drinks-grid" id="${gridId}">
                            ${subcategory.items.map(item => this.createDrinkCardHTML(item)).join('')}
                        </div>
                    </div>
                `;
            });
        } else if (tabId === 'cocktails') {
            // Hiển thị tất cả cocktails
            const cocktailCategory = categoryData.subcategories.find(sc => sc.id === 'classic-cocktails');
            if (cocktailCategory) {
                html = `
                    <div class="cocktail-intro highlighted">
                        <i class="fas fa-crown"></i>
                        <p>${categoryData.description}</p>
                    </div>
                    <div class="drinks-grid" id="cocktail-list">
                        ${cocktailCategory.items.map(item => this.createDrinkCardHTML(item)).join('')}
                    </div>
                `;
            }
        }
        
        container.innerHTML = html;
        
        // Gắn sự kiện cho các card
        this.attachDrinkCardEvents();
    }
    
    createFoodCardHTML(item) {
        return `
            <div class="food-card" data-id="${item.id}" data-type="food">
                <div class="food-image">
                    ${item.imageUrl ? 
                        `<img src="${item.imageUrl}" alt="${item.name}" class="food-photo" 
                             onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">` : 
                        `<div class="food-placeholder">
                            <i class="${item.image || 'fas fa-utensils'}"></i>
                         </div>`
                    }
                    <div class="food-overlay">
                        <span class="food-time"><i class="fas fa-clock"></i> ${item.prepTime}</span>
                        <span class="food-difficulty ${item.difficulty.toLowerCase()}">${item.difficulty}</span>
                    </div>
                </div>
                <div class="food-info">
                    <h3>${item.name}</h3>
                    <p class="food-desc">${item.description}</p>
                    <div class="food-rating">
                        ${this.generateStars(item.rating || 4.5)}
                        <span>${item.rating || 4.5}</span>
                    </div>
                    <div class="food-price">${item.price}</div>
                    <div class="food-actions">
                        <button class="btn btn-sm view-recipe" data-id="${item.id}" data-type="food">
                            <i class="fas fa-play-circle"></i> Xem công thức
                        </button>
                        <button class="btn btn-sm btn-icon favorite-btn ${this.favorites.has(`food-${item.id}`) ? 'active' : ''}" 
                                data-id="${item.id}" data-type="food">
                            <i class="${this.favorites.has(`food-${item.id}`) ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    createDrinkCardHTML(item) {
        const isCocktail = item.alcohol !== undefined;
        
        return `
            <div class="drink-card" data-id="${item.id}" data-type="drink">
                <div class="drink-image">
                    ${item.imageUrl ? 
                        `<img src="${item.imageUrl}" alt="${item.name}" class="drink-photo"
                             onerror="this.src='https://images.unsplash.com/photo-1551024709-8f23befc6f87?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">` : 
                        `<div class="drink-placeholder">
                            <i class="${item.image || 'fas fa-glass-cheers'}"></i>
                         </div>`
                    }
                    <div class="drink-overlay">
                        <span class="drink-time"><i class="fas fa-clock"></i> ${item.prepTime}</span>
                        ${isCocktail ? `<span class="drink-alcohol">${item.alcohol}</span>` : ''}
                    </div>
                </div>
                <div class="drink-info">
                    <h3>${item.name}</h3>
                    <p class="drink-desc">${item.description}</p>
                    <div class="drink-rating">
                        ${this.generateStars(item.rating || 4.5)}
                        <span>${item.rating || 4.5}</span>
                    </div>
                    <div class="drink-price">${item.price}</div>
                    <div class="drink-actions">
                        <button class="btn btn-sm view-recipe" data-id="${item.id}" data-type="drink">
                            <i class="fas fa-play-circle"></i> Xem công thức
                        </button>
                        <button class="btn btn-sm btn-icon favorite-btn ${this.favorites.has(`drink-${item.id}`) ? 'active' : ''}" 
                                data-id="${item.id}" data-type="drink">
                            <i class="${this.favorites.has(`drink-${item.id}`) ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
        if (halfStar) stars += '<i class="fas fa-star-half-alt"></i>';
        for (let i = 0; i < emptyStars; i++) stars += '<i class="far fa-star"></i>';
        
        return stars;
    }
    
    // ===== EVENT HANDLERS =====
    attachFoodCardEvents() {
        document.querySelectorAll('#food-page .view-recipe').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                const type = e.currentTarget.dataset.type;
                this.showRecipeModal(parseInt(id), type);
            });
        });
        
        document.querySelectorAll('#food-page .favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.currentTarget.dataset.id;
                const type = e.currentTarget.dataset.type;
                this.toggleFavorite(id, type, e.currentTarget);
            });
        });
    }
    
    attachDrinkCardEvents() {
        document.querySelectorAll('#drink-page .view-recipe').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                const type = e.currentTarget.dataset.type;
                this.showRecipeModal(parseInt(id), type);
            });
        });
        
        document.querySelectorAll('#drink-page .favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.currentTarget.dataset.id;
                const type = e.currentTarget.dataset.type;
                this.toggleFavorite(id, type, e.currentTarget);
            });
        });
    }
    
    // ===== MODAL =====
    initModal() {
        // Tạo modal nếu chưa có
        if (!document.getElementById('recipe-modal')) {
            const modalHTML = `
                <div id="recipe-modal" class="modal">
                    <div class="modal-content">
                        <button class="modal-close">&times;</button>
                        <div class="modal-header">
                            <h2 id="modal-recipe-name"></h2>
                            <div class="modal-meta" id="modal-recipe-meta"></div>
                        </div>
                        <div class="modal-body">
                            <div id="modal-recipe-details"></div>
                        </div>
                        <div class="modal-footer">
                            <button id="save-recipe" class="btn btn-primary">
                                <i class="far fa-heart"></i> Thêm vào yêu thích
                            </button>
                            <button class="btn btn-secondary close-modal">Đóng</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            
            // Thêm CSS cho modal
            const style = document.createElement('style');
            style.textContent = `
                .modal {
                    display: none;
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.5);
                    z-index: 1000;
                    overflow-y: auto;
                }
                .modal.show {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-content {
                    background: white;
                    border-radius: 15px;
                    width: 90%;
                    max-width: 800px;
                    max-height: 90vh;
                    overflow-y: auto;
                    position: relative;
                    animation: modalFadeIn 0.3s ease;
                }
                .dark-mode .modal-content {
                    background: #2d2d2d;
                    color: white;
                }
                @keyframes modalFadeIn {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .modal-close {
                    position: absolute;
                    right: 20px;
                    top: 15px;
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                }
                .dark-mode .modal-close {
                    color: #ccc;
                }
                .modal-header {
                    padding: 20px;
                    border-bottom: 1px solid #eee;
                }
                .dark-mode .modal-header {
                    border-bottom-color: #444;
                }
                .modal-body {
                    padding: 20px;
                }
                .modal-footer {
                    padding: 20px;
                    border-top: 1px solid #eee;
                    text-align: right;
                }
                .dark-mode .modal-footer {
                    border-top-color: #444;
                }
                .recipe-details {
                    display: grid;
                    gap: 20px;
                }
                .recipe-section {
                    margin-bottom: 20px;
                }
                .recipe-section h3 {
                    color: #667eea;
                    margin-bottom: 10px;
                }
                .dark-mode .recipe-section h3 {
                    color: #8ba1ff;
                }
                .ingredients-list, .steps-list {
                    list-style: none;
                    padding: 0;
                }
                .ingredient-item, .step-item {
                    padding: 8px 0;
                    border-bottom: 1px solid #f0f0f0;
                    display: flex;
                    justify-content: space-between;
                }
                .dark-mode .ingredient-item, .dark-mode .step-item {
                    border-bottom-color: #444;
                }
                .step-item {
                    display: block;
                }
                .step-number {
                    display: inline-block;
                    background: #667eea;
                    color: white;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    text-align: center;
                    margin-right: 10px;
                }
                .dark-mode .step-number {
                    background: #8ba1ff;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Close modal events
        document.querySelectorAll('.modal-close, .close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.hideRecipeModal());
        });
        
        document.getElementById('recipe-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideRecipeModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('recipe-modal').classList.contains('show')) {
                this.hideRecipeModal();
            }
        });
        
        // Save recipe button
        document.getElementById('save-recipe').addEventListener('click', () => {
            if (this.selectedRecipe) {
                this.toggleFavorite(this.selectedRecipe.id, this.selectedRecipe.type, null);
            }
        });
    }
    
    showRecipeModal(id, type) {
        this.selectedRecipe = this.findRecipeById(id, type);
        
        if (!this.selectedRecipe) {
            this.showNotification('Không tìm thấy công thức', 'error');
            return;
        }
        
        const modal = document.getElementById('recipe-modal');
        const recipe = this.selectedRecipe;
        
        // Cập nhật tên
        document.getElementById('modal-recipe-name').textContent = recipe.name;
        
        // Cập nhật meta info
        const metaHTML = `
            <span><i class="fas fa-clock"></i> ${recipe.prepTime}</span>
            ${recipe.difficulty ? `<span><i class="fas fa-signal"></i> ${recipe.difficulty}</span>` : ''}
            ${recipe.alcohol ? `<span><i class="fas fa-wine-glass-alt"></i> ${recipe.alcohol}</span>` : ''}
            <span><i class="fas fa-tag"></i> ${recipe.price}</span>
            <span>${this.generateStars(recipe.rating || 4.5)} ${recipe.rating || 4.5}</span>
        `;
        document.getElementById('modal-recipe-meta').innerHTML = metaHTML;
        
        // Cập nhật chi tiết
        let detailsHTML = `
            <div class="recipe-section">
                <h3><i class="fas fa-info-circle"></i> Mô tả</h3>
                <p>${recipe.description}</p>
                ${recipe.story ? `<p><strong>Câu chuyện:</strong> ${recipe.story}</p>` : ''}
                ${recipe.benefits ? `<p><strong>Lợi ích:</strong> ${recipe.benefits}</p>` : ''}
            </div>
        `;
        
        if (recipe.ingredients && recipe.ingredients.length > 0) {
            detailsHTML += `
                <div class="recipe-section">
                    <h3><i class="fas fa-list-check"></i> Nguyên liệu</h3>
                    <ul class="ingredients-list">
                        ${recipe.ingredients.map(ing => `
                            <li class="ingredient-item">
                                <span>${ing.name}</span>
                                <span>${ing.amount}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        
        if (recipe.steps && recipe.steps.length > 0) {
            detailsHTML += `
                <div class="recipe-section">
                    <h3><i class="fas fa-list-ol"></i> Các bước thực hiện</h3>
                    <ul class="steps-list">
                        ${recipe.steps.map((step, index) => `
                            <li class="step-item">
                                <span class="step-number">${index + 1}</span>
                                <span class="step-text">${step}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        
        if (recipe.tips) {
            detailsHTML += `
                <div class="recipe-section">
                    <h3><i class="fas fa-lightbulb"></i> Mẹo hay</h3>
                    <p>${recipe.tips}</p>
                </div>
            `;
        }
        
        document.getElementById('modal-recipe-details').innerHTML = detailsHTML;
        
        // Cập nhật nút yêu thích
        const saveBtn = document.getElementById('save-recipe');
        const favoriteId = `${type}-${id}`;
        const isFavorite = this.favorites.has(favoriteId);
        
        saveBtn.innerHTML = isFavorite ? 
            '<i class="fas fa-heart"></i> Xóa khỏi yêu thích' : 
            '<i class="far fa-heart"></i> Thêm vào yêu thích';
        
        saveBtn.className = isFavorite ? 'btn btn-danger' : 'btn btn-primary';
        
        // Hiển thị modal
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    findRecipeById(id, type) {
        if (type === 'food') {
            for (const category in this.foodData) {
                for (const subcategory of this.foodData[category].subcategories) {
                    const found = subcategory.items.find(item => item.id === id);
                    if (found) return found;
                }
            }
        } else if (type === 'drink') {
            for (const category in this.drinkData) {
                for (const subcategory of this.drinkData[category].subcategories) {
                    const found = subcategory.items.find(item => item.id === id);
                    if (found) return found;
                }
            }
        }
        return null;
    }
    
    hideRecipeModal() {
        const modal = document.getElementById('recipe-modal');
        modal.classList.remove('show');
        document.body.style.overflow = '';
        this.selectedRecipe = null;
    }
    
    showSearchResults(query, results) {
        // Tạm thời hiển thị modal với kết quả
        const result = results[0]; // Lấy kết quả đầu tiên
        if (result) {
            this.showRecipeModal(result.id, result.type);
        }
    }
    
    // ===== FAVORITES =====
    toggleFavorite(id, type, button) {
        const favoriteId = `${type}-${id}`;
        
        if (this.favorites.has(favoriteId)) {
            this.favorites.delete(favoriteId);
            if (button) {
                button.innerHTML = '<i class="far fa-heart"></i>';
                button.classList.remove('active');
            }
            this.showNotification('Đã xóa khỏi yêu thích', 'success');
        } else {
            this.favorites.add(favoriteId);
            if (button) {
                button.innerHTML = '<i class="fas fa-heart"></i>';
                button.classList.add('active');
            }
            this.showNotification('Đã thêm vào yêu thích', 'success');
        }
        
        // Cập nhật localStorage
        localStorage.setItem('favorites', JSON.stringify([...this.favorites]));
        
        // Cập nhật nút save trong modal nếu đang mở
        if (this.selectedRecipe && this.selectedRecipe.id === id && this.selectedRecipe.type === type) {
            const saveBtn = document.getElementById('save-recipe');
            const isFavorite = this.favorites.has(favoriteId);
            
            saveBtn.innerHTML = isFavorite ? 
                '<i class="fas fa-heart"></i> Xóa khỏi yêu thích' : 
                '<i class="far fa-heart"></i> Thêm vào yêu thích';
            
            saveBtn.className = isFavorite ? 'btn btn-danger' : 'btn btn-primary';
        }
    }
    
    // ===== BUTTONS =====
    initButtons() {
        // Watch video button
        const watchBtn = document.querySelector('.watch-btn');
        if (watchBtn) {
            watchBtn.addEventListener('click', () => {
                this.showNotification('Video mẫu sẽ phát trong phiên bản đầy đủ', 'info');
            });
        }
        
        // Footer links
        document.querySelectorAll('footer a[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.showPage(page);
                
                document.querySelectorAll('.nav-link').forEach(item => {
                    item.classList.remove('active');
                    if (item.dataset.page === page) {
                        item.classList.add('active');
                    }
                });
            });
        });
    }
    
    // ===== NOTIFICATIONS =====
    initNotifications() {
        // Tạo style cho notifications
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                color: white;
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 10000;
                transform: translateX(150%);
                transition: transform 0.3s ease;
                max-width: 350px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification.success {
                background: #10b981;
            }
            .notification.error {
                background: #ef4444;
            }
            .notification.warning {
                background: #f59e0b;
            }
            .notification.info {
                background: #3b82f6;
            }
            .notification-close {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                margin-left: auto;
                padding: 0;
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);
    }
    
    showNotification(message, type = 'info') {
        // Tạo notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Thêm vào page
        document.body.appendChild(notification);
        
        // Hiển thị với animation
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Tự động xóa sau 3 giây
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
        
        // Nút đóng
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
    }
    
    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
    
    // ===== STORAGE =====
    loadFromStorage() {
        // Load favorites
        const savedFavorites = localStorage.getItem('favorites');
        if (savedFavorites) {
            this.favorites = new Set(JSON.parse(savedFavorites));
        }
        
        // Load search history
        const savedSearchHistory = localStorage.getItem('searchHistory');
        if (savedSearchHistory) {
            this.searchHistory = JSON.parse(savedSearchHistory);
        }
    }
}

// Khởi tạo app khi DOM đã load
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FoodDrinkHubApp();
    console.log('🚀 FoodDrinkHubApp đã khởi động!');
});