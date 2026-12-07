const API_AUTH_URL = '/api/auth';

document.addEventListener('DOMContentLoaded', () => {
  checkAuthPage();
  setupAuthEvents();
});

function checkAuthPage() {
  const token = localStorage.getItem('token');
  const isLoginPage = window.location.pathname.includes('login.html');

  if (token && isLoginPage) {
    window.location.href = 'index.html';
  } else if (!token && !isLoginPage) {
    window.location.href = 'login.html';
  }

  const welcomeMsg = document.getElementById('welcome-msg');
  if (welcomeMsg && token) {
    const username = localStorage.getItem('username');
    welcomeMsg.textContent = `@${username}`;
  }
}

function switchTab(tab) {
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');

  if (tab === 'login') {
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    formLogin.classList.add('hidden');
    formRegister.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

function setupAuthEvents() {
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const btnLogout = document.getElementById('btn-logout');

  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        const res = await fetch(`${API_AUTH_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        localStorage.setItem('userId', data.userId);

        window.location.href = 'index.html';
      } catch (err) {
        alert(err.message);
      }
    });
  }

  if (formRegister) {
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value;
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;

      try {
        const res = await fetch(`${API_AUTH_URL}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        alert('Cuenta creada exitosamente');
        formRegister.reset();
        switchTab('login');
      } catch (err) {
        alert(err.message);
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.clear();
      window.location.href = 'login.html';
    });
  }
}