/**
 * auth.js - Xử lý đăng nhập / đăng ký với localStorage
 */

// ======================== PHẦN XÁC THỰC ========================

// Lấy danh sách users từ localStorage
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

// Lưu danh sách users
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Lấy thông tin user hiện tại (ưu tiên sessionStorage, sau đó localStorage)
function getCurrentUser() {
    let user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user) {
        user = JSON.parse(localStorage.getItem('currentUser'));
    }
    return user;
}

// Kiểm tra đã đăng nhập chưa
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Đăng ký tài khoản mới
function registerUser(username, email, password, fullname) {
    const users = getUsers();
    // Kiểm tra username hoặc email đã tồn tại
    const existing = users.find(u => u.username === username || u.email === email);
    if (existing) {
        return { success: false, message: 'Tên đăng nhập hoặc email đã được sử dụng!' };
    }
    // Tạo user mới
    const newUser = {
        username,
        email,
        password, // Trong thực tế nên mã hóa, demo thì để plain
        fullname: fullname || ''
    };
    users.push(newUser);
    saveUsers(users);
    return { success: true, message: 'Đăng ký thành công!' };
}

// Đăng nhập
function loginUser(identifier, password, remember) {
    const users = getUsers();
    const user = users.find(u => (u.username === identifier || u.email === identifier) && u.password === password);
    if (!user) {
        return { success: false, message: 'Sai tên đăng nhập/email hoặc mật khẩu!' };
    }
    // Tạo đối tượng session (không lưu mật khẩu)
    const sessionData = {
        username: user.username,
        email: user.email,
        fullname: user.fullname
    };
    if (remember) {
        localStorage.setItem('currentUser', JSON.stringify(sessionData));
        sessionStorage.removeItem('currentUser');
    } else {
        sessionStorage.setItem('currentUser', JSON.stringify(sessionData));
        localStorage.removeItem('currentUser');
    }
    return { success: true, message: 'Đăng nhập thành công!', user: sessionData };
}

// Đăng xuất
function logout() {
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('currentUser');
}

// ======================== PHẦN GIAO DIỆN ========================
function updateUI() {
    const user = getCurrentUser();
    const loginBtn = document.getElementById('open-login');
    const userInfo = document.getElementById('user-info');

    if (user) {
        // Đã đăng nhập
        if (loginBtn) loginBtn.style.display = 'none';
        if (userInfo) {
            userInfo.style.display = 'inline-block';
            userInfo.innerHTML = `Xin chào, ${user.fullname || user.username} <button id="logout-btn" class="btn-logout">Đăng xuất</button>`;
            // Gắn sự kiện cho nút đăng xuất vừa tạo
            document.getElementById('logout-btn').addEventListener('click', function() {
                logout();
                updateUI();
                alert('Đã đăng xuất');
            });
        }
    } else {
        // Chưa đăng nhập
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (userInfo) userInfo.style.display = 'none';
    }
}

// ======================== XỬ LÝ SỰ KIỆN ========================

document.addEventListener('DOMContentLoaded', function() {
    // Lấy các phần tử modal
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const openLoginBtn = document.getElementById('open-login');
    const showRegisterBtn = document.getElementById('show-register');
    const showLoginBtn = document.getElementById('show-login');
    const closeButtons = document.querySelectorAll('.modal-close');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const guideLink = document.getElementById('huong-dan-mon'); // Link cần bảo vệ

    // --- Mở modal đăng nhập ---
    if (openLoginBtn) {
        openLoginBtn.addEventListener('click', function() {
            loginModal.style.display = 'block';
        });
    }

    // --- Chuyển từ đăng nhập -> đăng ký ---
    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', function() {
            loginModal.style.display = 'none';
            registerModal.style.display = 'block';
        });
    }

    // --- Chuyển từ đăng ký -> đăng nhập ---
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function() {
            registerModal.style.display = 'none';
            loginModal.style.display = 'block';
        });
    }

    // --- Đóng modal khi click nút X ---
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) modal.style.display = 'none';
        });
    });

    // --- Đóng modal khi click ra ngoài ---
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // --- Xử lý đăng nhập ---
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const identifier = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            const remember = document.getElementById('login-remember').checked;

            const result = loginUser(identifier, password, remember);
            if (result.success) {
                alert(result.message);
                loginModal.style.display = 'none';
                updateUI();
            } else {
                alert(result.message);
            }
        });
    }

    // --- Xử lý đăng ký ---
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('register-username').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const confirm = document.getElementById('register-confirm').value;
            const fullname = document.getElementById('register-fullname').value.trim();

            // Kiểm tra mật khẩu khớp
            if (password !== confirm) {
                alert('Mật khẩu xác nhận không khớp!');
                return;
            }

            const result = registerUser(username, email, password, fullname);
            if (result.success) {
                alert(result.message);
                registerModal.style.display = 'none';
                loginModal.style.display = 'block'; // Chuyển sang đăng nhập
                // Có thể tự động điền username?
            } else {
                alert(result.message);
            }
        });
    }

    // --- Bảo vệ link "hướng dẫn các món" ---
    if (guideLink) {
        guideLink.addEventListener('click', function(e) {
            if (!isLoggedIn()) {
                e.preventDefault(); // Ngăn chuyển trang nếu là thẻ <a>
                alert('Vui lòng đăng nhập để xem hướng dẫn các món!');
                loginModal.style.display = 'block';
            }
            // Nếu đã đăng nhập, cho phép điều hướng bình thường
            // Nếu link là # thì có thể thay bằng window.location.href = '...'
        });
    }

    // Cập nhật UI lần đầu
    updateUI();
});