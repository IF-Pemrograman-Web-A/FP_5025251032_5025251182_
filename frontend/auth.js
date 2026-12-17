function requireLogin() {
    if (!localStorage.getItem('token')) {
        window.location.href = 'login.html';
    }
}

function setupLogout() {
    const logoutButton = document.getElementById('logout-button');

    if (logoutButton) {
        logoutButton.addEventListener('click', logout);
    }
}


async function logout() {
    try {
        await callApi('/api/auth/logout.php', 'POST');
    } catch (error) {
        console.log(error.message);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        window.location.href = 'login.html';
    }
}

async function handleLogin(event) {
    event.preventDefault();

    const button = document.getElementById('login-button');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    setLoading(button, true, 'Memeriksa...');

    try {
        const result = await callApi('/api/auth/login.php', 'POST', {
            email: email,
            password: password
        });

        if (!result.success) {
            showToast(result.message || 'Login gagal', 'error');
            return;
        }

        if (!result.data || !result.data.token) {
            showToast('Respons login belum berisi token.', 'error');
            return;
        }

        localStorage.setItem('token', result.data.token);

        if (result.data.user) {
            localStorage.setItem('user', JSON.stringify(result.data.user));
        }

        window.location.href = 'dashboard.html';

    } catch (error) {
        showToast(error.message, 'error');

    } finally {
        setLoading(button, false);
    }
}

async function handleRegister(event) {
    event.preventDefault();

    const button = document.getElementById('register-button');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (password.length < 6) {
        showToast('Password minimal 6 karakter', 'error');
        return;
    }

    setLoading(button, true, 'Mendaftarkan...');

    const result = await callApi('/api/auth/register.php', 'POST', {
        name: name,
        email: email,
        password: password
    });

    setLoading(button, false);

    if (!result.success) {
        showToast(result.message || 'Register gagal', 'error');
        return;
    }

    showToast(result.message || 'Akun berhasil dibuat');

    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        if (localStorage.getItem('token')) {
            window.location.href = 'dashboard.html';
            return;
        }

        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    setupLogout();
});