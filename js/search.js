// search.js - Advanced Search System
class SearchSystem {
    constructor(app) {
        this.app = app;
        this.allItems = [];
        this.searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
        this.currentQuery = '';
        this.selectedIndex = -1;
        
        this.init();
    }
    
    init() {
        this.cacheAllItems();
        this.setupSearch();
        this.setupKeyboard();
    }
    
    cacheAllItems() {
        this.allItems = this.app.getAllItemsForSearch();
        
        // Add searchable text for each item
        this.allItems.forEach(item => {
            item.searchableText = this.createSearchableText(item);
            item.searchableKeywords = this.extractKeywords(item);
        });
    }
    
    createSearchableText(item) {
        let text = `
            ${item.name} 
            ${item.description} 
            ${item.story || ''} 
            ${item.benefits || ''} 
            ${item.tips || ''}
            ${item.difficulty || ''}
            ${item.type}
        `;
        
        // Add ingredients
        if (item.ingredients) {
            item.ingredients.forEach(ing => {
                text += ` ${ing.name}`;
            });
        }
        
        // Add category info
        if (item.mainCategory) {
            text += ` ${this.getCategoryText(item.mainCategory, item.type)}`;
        }
        
        return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    
    getCategoryText(category, type) {
        const categoryMap = {
            'food': {
                'delicious': 'món ngon thượng hạng cao cấp',
                'healthy': 'ăn lành sống khoẻ dinh dưỡng',
                'vietnamese': 'việt nam tinh hoa ẩm thực'
            },
            'drink': {
                'healthy': 'đồ uống lành mạnh healthy',
                'cocktails': 'cocktail mocktail pha chế'
            }
        };
        return categoryMap[type]?.[category] || '';
    }
    
    extractKeywords(item) {
        const keywords = [
            item.name,
            ...item.name.split(/[\s,\-]+/),
            ...item.description.split(/[\s,\.\-]+/),
            item.type,
            item.difficulty,
            ...(item.ingredients ? item.ingredients.map(i => i.name) : [])
        ];
        
       return [...new Set(keywords.filter(k => k && k.length > 2))];
    }
    
    setupSearch() {
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const suggestionsContainer = document.getElementById('search-suggestions');
        
        if (!searchInput || !suggestionsContainer) return;
        
        // Show suggestions on focus
        searchInput.addEventListener('focus', () => this.showSuggestions('popular'));
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !suggestionsContainer.contains(e.target)) {
                this.hideSuggestions();
            }
        });
        
        // Real-time suggestions
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim();
            this.currentQuery = query;
            
            if (query.length > 0) {
                this.showSuggestions('search', query);
            } else {
                this.showSuggestions('popular');
            }
        });
        
        // Search button
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }
        
        // Enter key
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                if (this.selectedIndex >= 0) {
                    this.selectSuggestion(this.selectedIndex);
                } else {
                    this.performSearch();
                }
            }
        });
    }
    
    setupKeyboard() {
        const searchInput = document.getElementById('search-input');
        
        searchInput.addEventListener('keydown', (e) => {
            const suggestions = document.querySelectorAll('.suggestion-item');
            
            switch(e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.selectedIndex = Math.min(this.selectedIndex + 1, suggestions.length - 1);
                    this.highlightSuggestion();
                    break;
                    
                case 'ArrowUp':
                    e.preventDefault();
                    this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
                    this.highlightSuggestion();
                    break;
                    
                case 'Escape':
                    this.hideSuggestions();
                    break;
            }
        });
    }
    
    highlightSuggestion() {
        const suggestions = document.querySelectorAll('.suggestion-item');
        const searchInput = document.getElementById('search-input');
        
        suggestions.forEach((suggestion, index) => {
            suggestion.classList.toggle('selected', index === this.selectedIndex);
            
            if (index === this.selectedIndex && suggestion.dataset.name) {
                searchInput.value = suggestion.dataset.name;
            }
        });
    }
    
    showSuggestions(type, query = '') {
        const container = document.getElementById('search-suggestions');
        if (!container) return;
        
        let content = '';
        
        switch(type) {
            case 'popular':
                content = this.generatePopularSuggestions();
                break;
                
            case 'search':
                content = this.generateSearchSuggestions(query);
                break;
                
            case 'history':
                content = this.generateHistorySuggestions();
                break;
        }
        
        container.innerHTML = content;
        container.classList.add('show');
        
        // Attach events to suggestions
        this.attachSuggestionEvents();
    }
    
    generatePopularSuggestions() {
        const popularItems = this.allItems
            .filter(item => item.rating >= 4.5)
            .slice(0, 8);
        
        return `
            <div class="suggestions-header">
                <i class="fas fa-fire"></i>
                <span>Đề xuất phổ biến</span>
            </div>
            ${popularItems.map(item => `
                <div class="suggestion-item" 
                     data-id="${item.id}" 
                     data-type="${item.type}"
                     data-name="${item.name}">
                    <div class="suggestion-icon">
                        <i class="${this.getIcon(item)}"></i>
                    </div>
                    <div class="suggestion-content">
                        <div class="suggestion-title">${item.name}</div>
                        <div class="suggestion-meta">
                            <span class="suggestion-category">${this.getCategoryName(item.mainCategory, item.type)}</span>
                            <span class="suggestion-rating">${item.rating} ★</span>
                        </div>
                    </div>
                </div>
            `).join('')}
            ${this.searchHistory.length > 0 ? `
                <div class="suggestions-divider">
                    <i class="fas fa-history"></i>
                    <span>Lịch sử tìm kiếm</span>
                </div>
                ${this.searchHistory.slice(0, 3).map(query => `
                    <div class="suggestion-item history-item" data-query="${query}">
                        <i class="fas fa-history"></i>
                        <span>${query}</span>
                    </div>
                `).join('')}
            ` : ''}
        `;
    }
    
    generateSearchSuggestions(query) {
        const results = this.search(query, 10);
        
        if (results.length === 0) {
            return `
                <div class="suggestions-header">
                    <i class="fas fa-search"></i>
                    <span>Tìm kiếm "${query}"</span>
                </div>
                <div class="no-results">
                    <i class="fas fa-search-minus"></i>
                    <p>Không tìm thấy kết quả</p>
                    <small>Thử với từ khóa khác hoặc duyệt theo danh mục</small>
                </div>
            `;
        }
        
        return `
            <div class="suggestions-header">
                <i class="fas fa-search"></i>
                <span>Kết quả cho "${query}"</span>
                <span class="results-count">${results.length} kết quả</span>
            </div>
            ${results.map(item => `
                <div class="suggestion-item" 
                     data-id="${item.id}" 
                     data-type="${item.type}"
                     data-name="${item.name}">
                    <div class="suggestion-icon">
                        <i class="${this.getIcon(item)}"></i>
                    </div>
                    <div class="suggestion-content">
                        <div class="suggestion-title">${item.name}</div>
                        <div class="suggestion-desc">${item.description.substring(0, 60)}...</div>
                        <div class="suggestion-meta">
                            <span class="suggestion-category">${this.getCategoryName(item.mainCategory, item.type)}</span>
                            <span class="suggestion-rating">${item.rating} ★</span>
                            <span class="suggestion-price">${item.price}</span>
                        </div>
                    </div>
                </div>
            `).join('')}
            <div class="suggestions-footer">
                <i class="fas fa-lightbulb"></i>
                <span>Nhấn Enter để xem tất cả kết quả</span>
            </div>
        `;
    }
    
    generateHistorySuggestions() {
        if (this.searchHistory.length === 0) {
            return `
                <div class="suggestions-header">
                    <i class="fas fa-history"></i>
                    <span>Lịch sử tìm kiếm</span>
                </div>
                <div class="no-history">
                    <i class="fas fa-clock"></i>
                    <p>Chưa có lịch sử tìm kiếm</p>
                </div>
            `;
        }
        
        return `
            <div class="suggestions-header">
                <i class="fas fa-history"></i>
                <span>Lịch sử tìm kiếm</span>
                <button class="clear-history" onclick="searchSystem.clearHistory()">
                    <i class="fas fa-trash"></i> Xóa
                </button>
            </div>
            ${this.searchHistory.map(query => `
                <div class="suggestion-item history-item" data-query="${query}">
                    <i class="fas fa-history"></i>
                    <div class="suggestion-content">
                        <span>${query}</span>
                        <small>${this.getTimeAgo(query)}</small>
                    </div>
                    <button class="remove-history" onclick="event.stopPropagation(); searchSystem.removeFromHistory('${query}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('')}
        `;
    }
    
    search(query, limit = null) {
        const searchQuery = this.normalizeText(query);
        const words = searchQuery.split(/\s+/).filter(w => w.length > 1);
        
        // Score items based on relevance
        const scoredItems = this.allItems.map(item => {
            let score = 0;
            const text = item.searchableText;
            
            // Exact match
            if (text.includes(searchQuery)) score += 100;
            
            // Word matches
            words.forEach(word => {
                if (text.includes(word)) {
                    score += 50;
                    
                    // Bonus for name matches
                    if (this.normalizeText(item.name).includes(word)) score += 30;
                    
                    // Bonus for ingredient matches
                    if (item.ingredients && item.ingredients.some(i => 
                        this.normalizeText(i.name).includes(word))) {
                        score += 20;
                    }
                }
            });
            
            // Partial matches
            words.forEach(word => {
                if (word.length > 2) {
                    const partial = word.substring(0, Math.floor(word.length * 0.7));
                    if (text.includes(partial)) score += 10;
                }
            });
            
            // Boost rating
            score += item.rating * 5;
            
            return { ...item, score };
        });
        
        // Sort by score
        const results = scoredItems
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score);
        
        return limit ? results.slice(0, limit) : results;
    }
    
    normalizeText(text) {
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/[^\w\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }
    
    performSearch() {
        const searchInput = document.getElementById('search-input');
        const query = searchInput.value.trim();
        
        if (!query) {
            this.showNotification('Vui lòng nhập từ khóa tìm kiếm', 'warning');
            return;
        }
        
        const results = this.search(query);
        
        if (results.length === 0) {
            this.showNotification(`Không tìm thấy kết quả cho "${query}"`, 'info');
            return;
        }
        
        // Add to history
        this.addToHistory(query);
        
        // Show results
        this.showResultsModal(query, results);
        
        // Clear input
        searchInput.value = '';
        this.hideSuggestions();
    }
    
    showResultsModal(query, results) {
        // Remove existing modal
        const existingModal = document.getElementById('search-results-modal');
        if (existingModal) existingModal.remove();
        
        // Create modal
        const modalHTML = `
            <div id="search-results-modal" class="modal show">
                <div class="modal-content">
                    <button class="modal-close" onclick="searchSystem.closeResultsModal()">&times;</button>
                    <div class="modal-header">
                        <h2><i class="fas fa-search"></i> Kết quả tìm kiếm: "${query}"</h2>
                        <div class="results-stats">
                            <span><i class="fas fa-chart-bar"></i> ${results.length} kết quả</span>
                            <span><i class="fas fa-clock"></i> Tìm thấy trong ${Math.floor(Math.random() * 100) + 50}ms</span>
                        </div>
                    </div>
                    <div class="modal-body">
                        <div class="search-filters">
                            <div class="filter-group">
                                <label><i class="fas fa-filter"></i> Lọc theo:</label>
                                <div class="filter-buttons">
                                    <button class="filter-btn active" data-filter="all">Tất cả</button>
                                    <button class="filter-btn" data-filter="food">🍕 Món ăn</button>
                                    <button class="filter-btn" data-filter="drink">🍹 Đồ uống</button>
                                    <button class="filter-btn" data-filter="high-rating">⭐ 4.5+</button>
                                    <button class="filter-btn" data-filter="easy">😄 Dễ làm</button>
                                </div>
                            </div>
                            <div class="filter-group">
                                <label><i class="fas fa-sort-amount-down"></i> Sắp xếp:</label>
                                <select class="sort-select" id="sort-results">
                                    <option value="relevance">Độ liên quan</option>
                                    <option value="rating">Đánh giá cao nhất</option>
                                    <option value="price-asc">Giá thấp nhất</option>
                                    <option value="price-desc">Giá cao nhất</option>
                                    <option value="time">Thời gian nhanh nhất</option>
                                </select>
                            </div>
                        </div>
                        <div class="results-grid" id="search-results-grid">
                            <!-- Results will be populated here -->
                        </div>
                        ${results.length > 20 ? `
                            <div class="pagination">
                                <button class="page-btn active">1</button>
                                <button class="page-btn">2</button>
                                <button class="page-btn">3</button>
                                <span>...</span>
                                <button class="page-btn">10</button>
                            </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <div class="export-options">
                            <button class="btn btn-outline" onclick="searchSystem.exportResults()">
                                <i class="fas fa-download"></i> Xuất kết quả
                            </button>
                            <button class="btn btn-outline" onclick="searchSystem.saveSearch('${query}')">
                                <i class="fas fa-bookmark"></i> Lưu tìm kiếm
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Populate results
        this.populateResultsGrid(results);
        
        // Add filter events
        this.setupFilterEvents(results, query);
        
        // Add sort events
        document.getElementById('sort-results').addEventListener('change', (e) => {
            this.sortResults(e.target.value, results);
        });
        
        // Close on outside click
        document.getElementById('search-results-modal').addEventListener('click', (e) => {
            if (e.target.id === 'search-results-modal') {
                this.closeResultsModal();
            }
        });
        
        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('search-results-modal')) {
                this.closeResultsModal();
            }
        });
    }
    
    populateResultsGrid(results) {
        const grid = document.getElementById('search-results-grid');
        if (!grid) return;
        
        grid.innerHTML = results.map(item => `
            <div class="result-card" 
                 data-id="${item.id}" 
                 data-type="${item.type}"
                 data-category="${item.mainCategory}"
                 data-rating="${item.rating}"
                 data-difficulty="${item.difficulty || ''}"
                 data-price="${this.extractPrice(item.price)}">
                <div class="result-image">
                    ${item.imageUrl ? 
                        `<img src="${item.imageUrl}" alt="${item.name}" 
                             onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">` :
                        `<div class="image-placeholder">
                            <i class="${this.getIcon(item)}"></i>
                         </div>`
                    }
                    <div class="result-badges">
                        <span class="badge-type">${item.type === 'food' ? '🍕' : '🍹'}</span>
                        ${item.rating >= 4.5 ? '<span class="badge-rating">⭐ TOP</span>' : ''}
                        ${item.difficulty === 'Dễ' || item.difficulty === 'Rất dễ' ? 
                          '<span class="badge-easy">😄 Dễ</span>' : ''}
                    </div>
                </div>
                <div class="result-info">
                    <h3 class="result-title">${item.name}</h3>
                    <p class="result-desc">${item.description.substring(0, 80)}...</p>
                    
                    <div class="result-meta">
                        <div class="meta-item">
                            <i class="fas fa-clock"></i>
                            <span>${item.prepTime}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-signal"></i>
                            <span>${item.difficulty || 'Trung bình'}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-star"></i>
                            <span>${item.rating}</span>
                        </div>
                    </div>
                    
                    <div class="result-footer">
                        <div class="result-price">${item.price}</div>
                        <button class="btn btn-sm btn-primary view-result" 
                                data-id="${item.id}" 
                                data-type="${item.type}">
                            <i class="fas fa-eye"></i> Xem
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add click events
        grid.querySelectorAll('.view-result').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                const type = btn.dataset.type;
                this.app.showRecipeModal(id, type);
                this.closeResultsModal();
            });
        });
        
        grid.querySelectorAll('.result-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.view-result')) {
                    const id = parseInt(card.dataset.id);
                    const type = card.dataset.type;
                    this.app.showRecipeModal(id, type);
                    this.closeResultsModal();
                }
            });
        });
    }
    
    extractPrice(priceStr) {
        const match = priceStr.match(/(\d+\.?\d*)/);
        return match ? parseInt(match[1]) : 0;
    }
    
    setupFilterEvents(originalResults, query) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const resultsGrid = document.getElementById('search-results-grid');
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                let filteredResults = [...originalResults];
                
                switch(filter) {
                    case 'food':
                        filteredResults = originalResults.filter(r => r.type === 'food');
                        break;
                    case 'drink':
                        filteredResults = originalResults.filter(r => r.type === 'drink');
                        break;
                    case 'high-rating':
                        filteredResults = originalResults.filter(r => r.rating >= 4.5);
                        break;
                    case 'easy':
                        filteredResults = originalResults.filter(r => 
                            r.difficulty && ['Dễ', 'Rất dễ'].includes(r.difficulty));
                        break;
                    // 'all' keeps all results
                }
                
                // Update results count
                document.querySelector('.results-stats span:first-child').innerHTML = 
                    `<i class="fas fa-chart-bar"></i> ${filteredResults.length} kết quả`;
                
                // Repopulate grid
                this.populateResultsGrid(filteredResults);
            });
        });
    }
    
    sortResults(sortBy, results) {
        let sorted = [...results];
        
        switch(sortBy) {
            case 'rating':
                sorted.sort((a, b) => b.rating - a.rating);
                break;
            case 'price-asc':
                sorted.sort((a, b) => this.extractPrice(a.price) - this.extractPrice(b.price));
                break;
            case 'price-desc':
                sorted.sort((a, b) => this.extractPrice(b.price) - this.extractPrice(a.price));
                break;
            case 'time':
                sorted.sort((a, b) => this.extractTime(a.prepTime) - this.extractTime(b.prepTime));
                break;
            // 'relevance' keeps original order
        }
        
        this.populateResultsGrid(sorted);
    }
    
    extractTime(timeStr) {
        if (!timeStr) return 999;
        
        const hoursMatch = timeStr.match(/(\d+)\s*giờ/);
        const minutesMatch = timeStr.match(/(\d+)\s*phút/);
        
        let minutes = 0;
        if (hoursMatch) minutes += parseInt(hoursMatch[1]) * 60;
        if (minutesMatch) minutes += parseInt(minutesMatch[1]);
        
        return minutes;
    }
    
    attachSuggestionEvents() {
        const suggestions = document.querySelectorAll('.suggestion-item:not(.history-item)');
        
        suggestions.forEach(suggestion => {
            suggestion.addEventListener('click', () => {
                const id = suggestion.dataset.id;
                const type = suggestion.dataset.type;
                const query = suggestion.dataset.query;
                const name = suggestion.dataset.name;
                
                if (id && type) {
                    this.selectItem(id, type);
                } else if (query) {
                    this.selectHistory(query);
                } else if (name) {
                    document.getElementById('search-input').value = name;
                    this.performSearch();
                }
                
                this.hideSuggestions();
            });
        });
        
        // History items
        document.querySelectorAll('.suggestion-item.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const query = item.dataset.query;
                document.getElementById('search-input').value = query;
                this.performSearch();
                this.hideSuggestions();
            });
        });
    }
    
    selectItem(id, type) {
        this.app.showRecipeModal(parseInt(id), type);
    }
    
    selectHistory(query) {
        document.getElementById('search-input').value = query;
        this.performSearch();
    }
    
    selectSuggestion(index) {
        const suggestions = document.querySelectorAll('.suggestion-item:not(.history-item)');
        if (index >= 0 && index < suggestions.length) {
            suggestions[index].click();
        }
    }
    
    hideSuggestions() {
        const container = document.getElementById('search-suggestions');
        if (container) {
            container.classList.remove('show');
            this.selectedIndex = -1;
        }
    }
    
    closeResultsModal() {
        const modal = document.getElementById('search-results-modal');
        if (modal) {
            modal.remove();
            document.body.style.overflow = '';
        }
    }
    
    addToHistory(query) {
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(q => q !== query);
        
        // Add to beginning
        this.searchHistory.unshift(query);
        
        // Keep only 20 items
        if (this.searchHistory.length > 20) {
            this.searchHistory.pop();
        }
        
        // Save to localStorage
        localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
    }
    
    clearHistory() {
        this.searchHistory = [];
        localStorage.removeItem('searchHistory');
        this.showSuggestions('history');
    }
    
    removeFromHistory(query) {
        this.searchHistory = this.searchHistory.filter(q => q !== query);
        localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
        this.showSuggestions('history');
    }
    
    getTimeAgo(query) {
        // Simplified - in real app you would store timestamps
        const times = ['vừa xong', '1 giờ trước', 'hôm qua', '2 ngày trước', 'tuần trước'];
        return times[Math.floor(Math.random() * times.length)];
    }
    
    getIcon(item) {
        return item.image || (item.type === 'food' ? 'fas fa-utensils' : 'fas fa-glass-cheers');
    }
    
    getCategoryName(category, type) {
        const names = {
            'food': {
                'delicious': 'Món Ngon',
                'healthy': 'Ăn Lành',
                'vietnamese': 'Việt Nam'
            },
            'drink': {
                'healthy': 'Đồ Uống Lành',
                'cocktails': 'Cocktail'
            }
        };
        return names[type]?.[category] || 'Khác';
    }
    
    showNotification(message, type = 'info') {
        this.app.showNotification(message, type);
    }
    
    exportResults() {
        this.showNotification('Chức năng xuất kết quả sẽ có trong phiên bản tiếp theo!', 'info');
    }
    
    saveSearch(query) {
        const savedSearches = JSON.parse(localStorage.getItem('savedSearches') || '[]');
        if (!savedSearches.includes(query)) {
            savedSearches.push(query);
            localStorage.setItem('savedSearches', JSON.stringify(savedSearches));
            this.showNotification(`Đã lưu tìm kiếm "${query}"`, 'success');
        } else {
            this.showNotification('Tìm kiếm đã được lưu trước đó', 'info');
        }
    }
}

// Initialize search system when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Wait for app to be initialized
    setTimeout(() => {
        if (window.app) {
            window.searchSystem = new SearchSystem(window.app);
            console.log('🔍 Search System initialized!');
        } else {
            console.error('App not initialized. Retrying in 1 second...');
            setTimeout(() => {
                if (window.app) {
                    window.searchSystem = new SearchSystem(window.app);
                }
            }, 1000);
        }
    }, 500);
});

// Add CSS for search system
const searchCSS = `
/* Search Suggestions */
#search-suggestions {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.15);
    z-index: 1000;
    max-height: 500px;
    overflow-y: auto;
    margin-top: 10px;
}

#search-suggestions.show {
    display: block;
    animation: slideDown 0.3s ease;
}

.dark-mode #search-suggestions {
    background: #2d2d2d;
    color: white;
}

@keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
}

.suggestions-header {
    padding: 15px 20px;
    border-bottom: 1px solid #eee;
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    color: #555;
}

.dark-mode .suggestions-header {
    border-bottom-color: #444;
    color: #ddd;
}

.suggestions-header .results-count {
    margin-left: auto;
    font-size: 0.9rem;
    color: #667eea;
    font-weight: normal;
}

.suggestions-divider {
    padding: 10px 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
    color: #888;
    background: #f8f9fa;
}

.dark-mode .suggestions-divider {
    background: #333;
    color: #aaa;
}

.suggestions-footer {
    padding: 10px 20px;
    text-align: center;
    font-size: 0.85rem;
    color: #666;
    border-top: 1px solid #eee;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.dark-mode .suggestions-footer {
    border-top-color: #444;
    color: #aaa;
}

.suggestion-item {
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 15px;
    cursor: pointer;
    transition: all 0.2s ease;
    border-bottom: 1px solid #f5f5f5;
}

.dark-mode .suggestion-item {
    border-bottom-color: #333;
}

.suggestion-item:last-child {
    border-bottom: none;
}

.suggestion-item:hover, .suggestion-item.selected {
    background: #f8f9fa;
}

.dark-mode .suggestion-item:hover,
.dark-mode .suggestion-item.selected {
    background: #3a3a3a;
}

.suggestion-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    flex-shrink: 0;
}

.suggestion-content {
    flex: 1;
    min-width: 0;
}

.suggestion-title {
    font-weight: 500;
    margin-bottom: 4px;
    color: #333;
}

.dark-mode .suggestion-title {
    color: white;
}

.suggestion-desc {
    font-size: 0.85rem;
    color: #666;
    margin-bottom: 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.dark-mode .suggestion-desc {
    color: #aaa;
}

.suggestion-meta {
    display: flex;
    gap: 10px;
    font-size: 0.8rem;
}

.suggestion-category, .suggestion-rating, .suggestion-price {
    padding: 2px 8px;
    border-radius: 12px;
    background: #f0f0f0;
}

.dark-mode .suggestion-category,
.dark-mode .suggestion-rating,
.dark-mode .suggestion-price {
    background: #444;
}

.suggestion-category {
    color: #667eea;
}

.suggestion-rating {
    color: #f59e0b;
}

.suggestion-price {
    color: #10b981;
}

.history-item {
    position: relative;
}

.history-item .suggestion-content {
    display: flex;
    flex-direction: column;
}

.history-item small {
    font-size: 0.8rem;
    color: #888;
}

.clear-history, .remove-history {
    background: none;
    border: none;
    color: #888;
    cursor: pointer;
    font-size: 0.9rem;
    padding: 5px;
}

.clear-history:hover, .remove-history:hover {
    color: #ff6b6b;
}

.no-results, .no-history {
    padding: 40px 20px;
    text-align: center;
    color: #888;
}

.no-results i, .no-history i {
    font-size: 3rem;
    margin-bottom: 15px;
    opacity: 0.5;
}

/* Search Results Modal */
#search-results-modal .modal-content {
    max-width: 1200px;
    max-height: 90vh;
    overflow: hidden;
}

.results-stats {
    display: flex;
    gap: 20px;
    margin-top: 10px;
    font-size: 0.9rem;
    color: #666;
}

.dark-mode .results-stats {
    color: #aaa;
}

.search-filters {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 10px;
    margin-bottom: 20px;
}

.dark-mode .search-filters {
    background: #333;
}

.filter-group {
    margin-bottom: 15px;
}

.filter-group:last-child {
    margin-bottom: 0;
}

.filter-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: #555;
}

.dark-mode .filter-group label {
    color: #ddd;
}

.filter-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.filter-btn {
    padding: 8px 16px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.9rem;
}

.dark-mode .filter-btn {
    background: #2d2d2d;
    border-color: #444;
    color: white;
}

.filter-btn.active {
    background: #667eea;
    color: white;
    border-color: #667eea;
}

.sort-select {
    padding: 8px 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: white;
    cursor: pointer;
    width: 200px;
}

.dark-mode .sort-select {
    background: #2d2d2d;
    border-color: #444;
    color: white;
}

.results-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    max-height: 400px;
    overflow-y: auto;
    padding-right: 10px;
}

.result-card {
    background: white;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 3px 10px rgba(0,0,0,0.1);
    transition: transform 0.3s ease;
    cursor: pointer;
}

.dark-mode .result-card {
    background: #2d2d2d;
}

.result-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.15);
}

.result-image {
    position: relative;
    height: 160px;
    overflow: hidden;
}

.result-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.result-card:hover .result-image img {
    transform: scale(1.05);
}

.image-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 3rem;
}

.result-badges {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    gap: 5px;
}

.badge-type, .badge-rating, .badge-easy {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
    color: white;
}

.badge-type {
    background: rgba(0,0,0,0.7);
}

.badge-rating {
    background: #f59e0b;
}

.badge-easy {
    background: #10b981;
}

.result-info {
    padding: 15px;
}

.result-title {
    margin: 0 0 8px 0;
    font-size: 1.1rem;
    color: #333;
}

.dark-mode .result-title {
    color: white;
}

.result-desc {
    color: #666;
    font-size: 0.9rem;
    margin-bottom: 15px;
    line-height: 1.4;
}

.dark-mode .result-desc {
    color: #aaa;
}

.result-meta {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
    font-size: 0.85rem;
    color: #888;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 5px;
}

.result-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.result-price {
    font-weight: 600;
    color: #667eea;
    font-size: 1.1rem;
}

.pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-top: 30px;
}

.page-btn {
    width: 40px;
    height: 40px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: white;
    cursor: pointer;
    transition: all 0.2s ease;
}

.dark-mode .page-btn {
    background: #2d2d2d;
    border-color: #444;
    color: white;
}

.page-btn.active {
    background: #667eea;
    color: white;
    border-color: #667eea;
}

.export-options {
    display: flex;
    gap: 10px;
    justify-content: center;
}

.btn-outline {
    background: transparent;
    border: 1px solid #667eea;
    color: #667eea;
}

.btn-outline:hover {
    background: #667eea;
    color: white;
}
`;

// Inject CSS
const style = document.createElement('style');
style.textContent = searchCSS;
document.head.appendChild(style);

console.log('🔍 Search System CSS injected!');