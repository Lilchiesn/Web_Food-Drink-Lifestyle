// dark-mode.js
(function() {
    // Hàm khởi tạo dark mode
    function initDarkMode() {
        const themeBtn = document.getElementById('theme-btn');
        if (!themeBtn) return;

        // Kiểm tra theme đã lưu
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        updateButton();

        // Lắng nghe sự kiện click
        themeBtn.addEventListener('click', toggleTheme);
    }

    // Hàm chuyển đổi theme
    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateButton();
    }

    // Cập nhật icon và text trên nút
    function updateButton() {
        const themeBtn = document.getElementById('theme-btn');
        if (!themeBtn) return;
        
        const isDark = document.body.classList.contains('dark-mode');
        const icon = themeBtn.querySelector('i');
        const span = themeBtn.querySelector('span');
        
        if (isDark) {
            icon.className = 'fas fa-sun';
            span.textContent = 'Light Mode';
            // Nếu dùng data-lang, bạn có thể set attribute
            span.setAttribute('data-lang', 'theme-light');
        } else {
            icon.className = 'fas fa-moon';
            span.textContent = 'Dark Mode';
            span.setAttribute('data-lang', 'theme-dark');
        }
    }

    // Chạy khi DOM đã sẵn sàng
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDarkMode);
    } else {
        initDarkMode();
    }
})();