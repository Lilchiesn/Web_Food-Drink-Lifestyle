// main.js

// ===== KHỞI TẠO TRANG WEB =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('Food & Drink Hub đang khởi động...');
    
    // Khởi tạo menu mobile
    initMobileMenu();
    
    // Khởi tạo search
    initSearch();
    
    // Khởi tạo chuyển trang
    initPageNavigation();
    
    // Hiển thị nội dung trang chủ
    loadHomePage();
    
    // Hiển thị floating icons (chỉ trên desktop)
    if (window.innerWidth > 768) {
        createFloatingIcons();
    }
    
    // Xử lý scroll
    window.addEventListener('scroll', handleScroll);
    
    console.log('Trang web đã sẵn sàng!');
});

// ===== XỬ LÝ MENU MOBILE =====

// ===== XỬ LÝ TÌM KIẾM =====
function initSearch() {
    const searchInput = document.querySelector('.search-box input');
    const searchButton = document.querySelector('.search-box button');
    
    if (searchInput && searchButton) {
        searchButton.addEventListener('click', function() {
            performSearch(searchInput.value);
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
            }
        });
        
        // Autocomplete suggestions
        searchInput.addEventListener('input', function() {
            showSearchSuggestions(this.value);
        });
    }
}

function displaySearchResults(results, query) {
    // Xóa nội dung hiện tại
    const container = document.querySelector('.container');
    if (!container) return;
    
    // Tạo trang kết quả
    const resultsHTML = `
        <div class="search-results">
            <h2>Kết quả tìm kiếm cho: "${query}"</h2>
            <p>Tìm thấy ${results.length} kết quả</p>
            
            ${results.length > 0 ? `
                <div class="results-grid">
                    ${results.map(item => `
                        <div class="result-card ${item.type}">
                            <div class="result-icon">
                                <i class="fas ${item.image}"></i>
                            </div>
                            <div class="result-content">
                                <h3>${item.name}</h3>
                                <p>${item.description}</p>
                                <div class="result-meta">
                                    <span class="price">${item.price}</span>
                                    <span class="time">⏱ ${item.prepTime}</span>
                                </div>
                                <button class="btn view-btn" onclick="showDetail(${item.id}, '${item.type}')">
                                    Xem chi tiết
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : `
                <div class="no-results">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>Không tìm thấy kết quả</h3>
                    <p>Hãy thử tìm kiếm với từ khóa khác</p>
                </div>
            `}
        </div>
    `;
    
    // Hiển thị kết quả
    showPage('search-results', resultsHTML);
}

// ===== CHUYỂN TRANG =====
function initPageNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Lấy loại trang từ data-page hoặc nội dung
            let pageType = this.getAttribute('data-page');
            if (!pageType) {
                const text = this.querySelector('span').textContent;
                if (text.includes('Trang chủ')) pageType = 'home';
                else if (text.includes('Món ăn')) pageType = 'food';
                else if (text.includes('Đồ uống')) pageType = 'drink';
                else if (text.includes('Hướng dẫn')) pageType = 'guide';
            }
            
            // Chuyển trang
            switch(pageType) {
                case 'home':
                    loadHomePage();
                    break;
                case 'food':
                    loadFoodPage();
                    break;
                case 'drink':
                    loadDrinkPage();
                    break;
                case 'guide':
                    loadGuidePage();
                    break;
                default:
                    loadHomePage();
            }
            
            // Cập nhật active state
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function showPage(pageId, content) {
    // Ẩn tất cả các trang
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Tạo hoặc tìm trang cần hiển thị
    let page = document.getElementById(pageId);
    if (!page) {
        page = document.createElement('div');
        page.id = pageId;
        page.className = 'page';
        document.querySelector('main').appendChild(page);
    }
    
    // Cập nhật nội dung
    if (content) {
        page.innerHTML = content;
    }
    
    // Hiển thị trang
    page.classList.add('active');
    
    // Cuộn lên đầu
    window.scrollTo(0, 0);
}

// ===== TRANG CHỦ =====
function loadHomePage() {
    const homeHTML = `
        <div class="hero-section">
            <div class="hero-content">
                <h1>Food&Drink Hub</h1>
                <p class="subtitle">Nơi ẩm thực kể chuyện</p>
                <p class="tagline">Khám phá thế giới ẩm thực đa dạng - Nơi hương vị và sức khỏe hòa quyện</p>
                <div class="hero-buttons">
                    <button class="btn explore-btn" onclick="loadFoodPage()">
                        <i class="fas fa-utensils"></i> Khám phá món ăn
                    </button>
                    <button class="btn explore-btn" onclick="loadDrinkPage()">
                        <i class="fas fa-glass-martini"></i> Khám phá đồ uống
                    </button>
                </div>
            </div>
        </div>
        
        <div class="features-section">
            <div class="container">
                <h2>THẾ GIỚI MÓN ĂN</h2>
                <p class="section-description">Hướng dẫn chi tiết từng bước - Tự tin vào bếp</p>
                
                <div class="features-grid">
                    <div class="feature-card">
                        <div class="feature-icon delicious">
                            <i class="fas fa-fire"></i>
                        </div>
                        <h3>Món Ngon</h3>
                        <p>Những món ăn khiến tim bạn rung động</p>
                        <button class="btn feature-btn" onclick="loadFoodCategory('delicious')">
                            Khám phá
                        </button>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon healthy">
                            <i class="fas fa-heart"></i>
                        </div>
                        <h3>Ăn Lành</h3>
                        <p>Món ăn mà cơ thể bạn biết ơn</p>
                        <button class="btn feature-btn" onclick="loadFoodCategory('healthy')">
                            Khám phá
                        </button>
                    </div>
                    
                    <div class="feature-card">
                        <div class="feature-icon vietnamese">
                            <i class="fas fa-flag"></i>
                        </div>
                        <h3>Ẩm Thực Việt</h3>
                        <p>Hương vị quê hương</p>
                        <button class="btn feature-btn" onclick="loadFoodCategory('vietnamese')">
                            Khám phá
                        </button>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="highlight-section">
            <div class="container">
                <h2>🥗 Món Ngon Tuyệt Đỉnh</h2>
                <p class="section-description">Những công thức đã được kiểm chứng, dễ làm và ngon không cưỡng nổi</p>
                
                <div class="highlight-grid">
                    <!-- Sẽ thêm món ăn nổi bật -->
                </div>
            </div>
        </div>
    `;
    
    showPage('home-page', homeHTML);
    loadHighlightedFoods();
}

// ===== TRANG MÓN ĂN =====
function loadFoodPage() {
    const foodHTML = `
        <div class="food-page">
            <div class="container">
                <h1>Thế Giới Món Ăn</h1>
                <p class="page-description">Khám phá hàng ngàn công thức nấu ăn từ đơn giản đến phức tạp</p>
                
                <div class="food-categories">
                    ${Object.keys(foodData).map(categoryKey => {
                        const category = foodData[categoryKey];
                        return `
                            <div class="category-section" id="${categoryKey}">
                                <h2>${category.title}</h2>
                                <p>${category.description}</p>
                                
                                <div class="subcategories">
                                    ${category.subcategories.map(subcategory => `
                                        <div class="subcategory-card" onclick="loadFoodSubcategory('${categoryKey}', '${subcategory.id}')">
                                            <div class="subcategory-icon">
                                                <i class="${subcategory.icon}"></i>
                                            </div>
                                            <h3>${subcategory.name}</h3>
                                            <p>${subcategory.items.length} món</p>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
    
    showPage('food-page', foodHTML);
}

function loadFoodCategory(categoryKey) {
    const category = foodData[categoryKey];
    if (!category) return;
    
    const categoryHTML = `
        <div class="category-detail">
            <div class="container">
                <button class="back-btn" onclick="loadFoodPage()">
                    <i class="fas fa-arrow-left"></i> Quay lại
                </button>
                
                <h1>${category.title}</h1>
                <p>${category.description}</p>
                
                <div class="subcategories-detail">
                    ${category.subcategories.map(subcategory => `
                        <div class="subcategory-section">
                            <h2><i class="${subcategory.icon}"></i> ${subcategory.name}</h2>
                            
                            <div class="items-grid">
                                ${subcategory.items.map(item => `
                                    <div class="food-card" onclick="showFoodDetail(${item.id})">
                                        <div class="food-image">
                                            <i class="${item.image}"></i>
                                        </div>
                                        <div class="food-content">
                                            <h3>${item.name}</h3>
                                            <p>${item.description}</p>
                                            <div class="food-meta">
                                                <span class="rating">⭐ ${item.rating}</span>
                                                <span class="time">⏱ ${item.prepTime}</span>
                                                <span class="difficulty">${item.difficulty}</span>
                                            </div>
                                            <div class="food-price">${item.price}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    showPage(`food-category-${categoryKey}`, categoryHTML);
}

function showFoodDetail(itemId) {
    let foundItem = null;
    let categoryInfo = null;
    
    // Tìm món ăn
    Object.keys(foodData).forEach(categoryKey => {
        foodData[categoryKey].subcategories.forEach(subcategory => {
            const item = subcategory.items.find(i => i.id === itemId);
            if (item) {
                foundItem = item;
                categoryInfo = { categoryKey, subcategoryName: subcategory.name };
            }
        });
    });
    
    if (!foundItem) return;
    
    const detailHTML = `
        <div class="food-detail">
            <div class="container">
                <button class="back-btn" onclick="loadFoodCategory('${categoryInfo.categoryKey}')">
                    <i class="fas fa-arrow-left"></i> Quay lại
                </button>
                
                <div class="detail-header">
                    <div class="detail-image">
                        <i class="${foundItem.image} fa-4x"></i>
                    </div>
                    <div class="detail-info">
                        <h1>${foundItem.name}</h1>
                        <p class="detail-description">${foundItem.description}</p>
                        <div class="detail-meta">
                            <div class="meta-item">
                                <i class="fas fa-clock"></i>
                                <span>${foundItem.prepTime}</span>
                            </div>
                            <div class="meta-item">
                                <i class="fas fa-signal"></i>
                                <span>${foundItem.difficulty}</span>
                            </div>
                            <div class="meta-item">
                                <i class="fas fa-star"></i>
                                <span>${foundItem.rating}/5</span>
                            </div>
                            <div class="meta-item price">
                                <i class="fas fa-tag"></i>
                                <span>${foundItem.price}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-content">
                    <div class="detail-section">
                        <h2><i class="fas fa-book"></i> Câu chuyện</h2>
                        <p>${foundItem.story}</p>
                    </div>
                    
                    <div class="detail-section">
                        <h2><i class="fas fa-shopping-basket"></i> Nguyên liệu</h2>
                        <div class="ingredients-grid">
                            ${foundItem.ingredients.map(ing => `
                                <div class="ingredient">
                                    <span class="name">${ing.name}</span>
                                    <span class="amount">${ing.amount}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h2><i class="fas fa-list-ol"></i> Các bước thực hiện</h2>
                        <div class="steps">
                            ${foundItem.steps.map((step, index) => `
                                <div class="step">
                                    <div class="step-number">${index + 1}</div>
                                    <div class="step-content">${step}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h2><i class="fas fa-lightbulb"></i> Mẹo hay</h2>
                        <div class="tip-box">
                            <p>${foundItem.tips}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showPage(`food-detail-${itemId}`, detailHTML);
}

// ===== TRANG ĐỒ UỐNG =====
function loadDrinkPage() {
    const drinkHTML = `
        <div class="drink-page">
            <div class="container">
                <h1>Thế Giới Đồ Uống</h1>
                <p class="page-description">Mỗi thức uống là một trải nghiệm đặc biệt</p>
                
                <div class="drink-categories">
                    ${Object.keys(drinkData).map(categoryKey => {
                        const category = drinkData[categoryKey];
                        return `
                            <div class="category-section" id="${categoryKey}">
                                <h2>${category.title}</h2>
                                <p>${category.description}</p>
                                
                                <div class="subcategories">
                                    ${category.subcategories.map(subcategory => `
                                        <div class="subcategory-card" onclick="loadDrinkSubcategory('${categoryKey}', '${subcategory.id}')">
                                            <div class="subcategory-icon">
                                                <i class="${subcategory.icon}"></i>
                                            </div>
                                            <h3>${subcategory.name}</h3>
                                            <p>${subcategory.items.length} thức uống</p>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
    
    showPage('drink-page', drinkHTML);
}

function loadDrinkCategory(categoryKey) {
    const category = drinkData[categoryKey];
    if (!category) return;
    
    const categoryHTML = `
        <div class="category-detail">
            <div class="container">
                <button class="back-btn" onclick="loadDrinkPage()">
                    <i class="fas fa-arrow-left"></i> Quay lại
                </button>
                
                <h1>${category.title}</h1>
                <p>${category.description}</p>
                
                <div class="subcategories-detail">
                    ${category.subcategories.map(subcategory => `
                        <div class="subcategory-section">
                            <h2><i class="${subcategory.icon}"></i> ${subcategory.name}</h2>
                            
                            <div class="items-grid">
                                ${subcategory.items.map(item => `
                                    <div class="drink-card" onclick="showDrinkDetail(${item.id})">
                                        <div class="drink-image">
                                            <i class="${item.image}"></i>
                                        </div>
                                        <div class="drink-content">
                                            <h3>${item.name}</h3>
                                            <p>${item.description}</p>
                                            <div class="drink-meta">
                                                <span class="rating">⭐ ${item.rating}</span>
                                                <span class="time">⏱ ${item.prepTime}</span>
                                                ${item.alcohol ? `<span class="alcohol">${item.alcohol}</span>` : ''}
                                            </div>
                                            <div class="drink-price">${item.price}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    showPage(`drink-category-${categoryKey}`, categoryHTML);
}

// ===== TRANG HƯỚNG DẪN =====
function loadGuidePage() {
    const guideHTML = `
        <div class="guide-page">
            <div class="container">
                <h1>Hướng Dẫn Nấu Ăn</h1>
                <p class="page-description">Mẹo vặt và kỹ thuật nấu ăn từ cơ bản đến nâng cao</p>
                
                <div class="guides-grid">
                    <div class="guide-card">
                        <i class="fas fa-knife-kitchen"></i>
                        <h3>Kỹ Thuật Cắt Thái</h3>
                        <p>Học cách cắt thái đúng cách để món ăn ngon và đẹp mắt</p>
                    </div>
                    
                    <div class="guide-card">
                        <i class="fas fa-thermometer"></i>
                        <h3>Kiểm Soát Nhiệt Độ</h3>
                        <p>Cách điều chỉnh nhiệt độ phù hợp cho từng món ăn</p>
                    </div>
                    
                    <div class="guide-card">
                        <i class="fas fa-balance-scale"></i>
                        <h3>Đo Lường Nguyên Liệu</h3>
                        <p>Cách đo lường chính xác để món ăn hoàn hảo</p>
                    </div>
                    
                    <div class="guide-card">
                        <i class="fas fa-clock"></i>
                        <h3>Quản Lý Thời Gian</h3>
                        <p>Cách sắp xếp thời gian nấu nướng hiệu quả</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showPage('guide-page', guideHTML);
}

// ===== FLOATING ICONS =====
function createFloatingIcons() {
    const icons = ['🍔', '🍕', '🍣', '🍩', '🍎', '🥑', '🍇', '🥐', '🍗', '🥗', '🍝', '🍦'];
    const animatedBg = document.querySelector('.animated-bg');
    
    if (!animatedBg) return;
    
    // Tạo 20 icon ngẫu nhiên
    for (let i = 0; i < 20; i++) {
        const icon = document.createElement('div');
        icon.className = 'floating-icon';
        
        if (i % 5 === 0) icon.classList.add('large');
        if (i % 3 === 0) icon.classList.add('small');
        
        icon.textContent = icons[Math.floor(Math.random() * icons.length)];
        
        // Vị trí ngẫu nhiên
        icon.style.left = `${Math.random() * 100}%`;
        icon.style.top = `${Math.random() * 100}%`;
        
        // Animation delay ngẫu nhiên
        icon.style.animationDelay = `${Math.random() * 2}s`;
        
        animatedBg.appendChild(icon);
    }
}

// ===== THEME TOGGLE =====


function updateThemeIcon(button, theme) {
    const icon = button.querySelector('i');
    if (icon) {
        if (theme === 'light') {
            icon.className = 'fas fa-moon';
        } else {
            icon.className = 'fas fa-sun';
        }
    }
}

// ===== SCROLL HANDLING =====
function handleScroll() {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// ===== LOAD HIGHLIGHTED FOODS =====
function loadHighlightedFoods() {
    // Lấy 3 món ăn ngẫu nhiên
    const allFoods = [];
    Object.keys(foodData).forEach(category => {
        foodData[category].subcategories.forEach(subcategory => {
            subcategory.items.forEach(item => {
                allFoods.push({...item, category});
            });
        });
    });
    
    // Chọn ngẫu nhiên 3 món
    const shuffled = allFoods.sort(() => 0.5 - Math.random());
    const highlighted = shuffled.slice(0, 3);
    
    const grid = document.querySelector('.highlight-grid');
    if (grid) {
        grid.innerHTML = highlighted.map(item => `
            <div class="highlight-card" onclick="showFoodDetail(${item.id})">
                <div class="highlight-image">
                    <i class="${item.image}"></i>
                </div>
                <div class="highlight-content">
                    <h3>${item.name}</h3>
                    <p>${item.description.substring(0, 80)}...</p>
                    <div class="highlight-meta">
                        <span>⭐ ${item.rating}</span>
                        <span>⏱ ${item.prepTime}</span>
                        <span>${item.price}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// ===== THÊM CSS CẦN THIẾT =====
function addDynamicStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Hero Section */
        .hero-section {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            padding: 100px 20px;
            text-align: center;
            border-radius: 20px;
            margin: 20px;
            margin-top: 100px;
        }
        
        .hero-content h1 {
            font-size: 3.5rem;
            margin-bottom: 10px;
        }
        
        .subtitle {
            font-size: 1.5rem;
            font-style: italic;
            margin-bottom: 20px;
        }
        
        .tagline {
            font-size: 1.2rem;
            max-width: 600px;
            margin: 0 auto 30px;
        }
        
        .hero-buttons {
            display: flex;
            gap: 20px;
            justify-content: center;
            flex-wrap: wrap;
        }
        
        /* Features Section */
        .features-section {
            padding: 60px 20px;
        }
        
        .section-description {
            text-align: center;
            margin-bottom: 40px;
            font-size: 1.1rem;
            color: var(--gray);
        }
        
        .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
        }
        
        .feature-card {
            background: white;
            padding: 30px;
            border-radius: 15px;
            text-align: center;
            box-shadow: var(--shadow-md);
            transition: var(--transition);
        }
        
        .feature-card:hover {
            transform: translateY(-10px);
            box-shadow: var(--shadow-lg);
        }
        
        .feature-icon {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 20px;
            font-size: 2rem;
        }
        
        .feature-icon.delicious {
            background: linear-gradient(135deg, #ff6b6b, #ffa500);
            color: white;
        }
        
        .feature-icon.healthy {
            background: linear-gradient(135deg, #2adbd0, #64f5e7);
            color: white;
        }
        
        .feature-icon.vietnamese {
            background: linear-gradient(135deg, #ff3345, #ff6b6b);
            color: white;
        }
        
        /* Cards */
        .food-card, .drink-card, .highlight-card {
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: var(--shadow-sm);
            transition: var(--transition);
            cursor: pointer;
        }
        
        .food-card:hover, .drink-card:hover, .highlight-card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-md);
        }
        
        .food-image, .drink-image, .highlight-image {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            height: 150px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            color: white;
        }
        
        .food-content, .drink-content, .highlight-content {
            padding: 20px;
        }
        
        /* Grid layouts */
        .items-grid, .highlight-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        
        /* Subcategories */
        .subcategories {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .subcategory-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            cursor: pointer;
            box-shadow: var(--shadow-sm);
            transition: var(--transition);
        }
        
        .subcategory-card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-md);
        }
        
        .subcategory-icon {
            font-size: 2rem;
            color: var(--primary);
            margin-bottom: 10px;
        }
        
        /* Detail pages */
        .detail-header {
            display: flex;
            flex-wrap: wrap;
            gap: 40px;
            margin-bottom: 40px;
            align-items: center;
        }
        
        .detail-image {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            width: 200px;
            height: 200px;
            border-radius: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
        }
        
        .detail-meta {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
            margin-top: 20px;
        }
        
        .meta-item {
            display: flex;
            align-items: center;
            gap: 8px;
            background: var(--light);
            padding: 8px 15px;
            border-radius: 20px;
        }
        
        .detail-section {
            margin-bottom: 40px;
        }
        
        .ingredients-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 10px;
        }
        
        .ingredient {
            display: flex;
            justify-content: space-between;
            padding: 10px 15px;
            background: var(--light);
            border-radius: 8px;
        }
        
        .steps {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        
        .step {
            display: flex;
            gap: 15px;
            align-items: flex-start;
        }
        
        .step-number {
            background: var(--primary);
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }
        
        /* Dark mode */
        [data-theme="dark"] {
            --dark: #ffffff;
            --light: #0e191c;
            --white: #1a1a1a;
            --gray: #cccccc;
        }
        
        [data-theme="dark"] .feature-card,
        [data-theme="dark"] .food-card,
        [data-theme="dark"] .drink-card,
        [data-theme="dark"] .subcategory-card {
            background: #2a2a2a;
            color: white;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
            .hero-section {
                margin: 10px;
                margin-top: 80px;
                padding: 50px 20px;
            }
            
            .hero-content h1 {
                font-size: 2.5rem;
            }
            
            .hero-buttons {
                flex-direction: column;
            }
            
            .detail-header {
                flex-direction: column;
                text-align: center;
            }
            
            .detail-meta {
                justify-content: center;
            }
            
            .items-grid, .highlight-grid {
                grid-template-columns: 1fr;
            }
        }
    `;
    
    document.head.appendChild(style);
}

// Gọi hàm thêm CSS
addDynamicStyles();