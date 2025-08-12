
// Backend API URL'leri
const AUTH_SERVICE = 'https://10.12.15.4:8443/auth';
const USER_SERVICE = 'https://10.12.15.4:8443/user';
const ROOT = 'https://10.12.15.4:8443'

// DOM elementleri
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const twoFASection = document.getElementById('twoFASection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const twoFAForm = document.getElementById('twoFAForm');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const verifyBtn = document.getElementById('verifyBtn');
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');
const twoFAMessage = document.getElementById('twoFAMessage');
const welcomeMessage = document.getElementById('welcomeMessage');

let currentUserEmail = '';

function triggerFileUpload() {
    document.getElementById('avatarUpload').click();
  }

  async function uploadAvatar() {
    const fileInput = document.getElementById('avatarUpload');
    const statusDiv = document.getElementById('uploadStatus');

    if (!fileInput.files.length) return;

    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    statusDiv.innerText = 'Uploading...';

    try {
      const response = await fetch(`${ROOT}/uploads/upload?username=${localStorage.getItem('username')}`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (response.ok) {
        document.getElementById('userAvatar').src = `${ROOT}${result.url}`;
        statusDiv.innerText = 'Upload successful!';
      } else {
        statusDiv.innerText = 'Upload failed: ' + result.error;
      }
    } catch (error) {
      statusDiv.innerText = 'Upload error: ' + error.message;
    }
  }

window.addEventListener('DOMContentLoaded', async function() {
    // Read URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const username = urlParams.get('username');
    const email = urlParams.get('email');
    
    if (token) {
        // Store the authentication data
        localStorage.setItem('authToken', token);
        localStorage.setItem('username', username);
        localStorage.setItem('email', email);
        
        // Clean up URL and redirect
        window.history.replaceState({}, document.title, "/");
        
        // Redirect to dashboard or update UI
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');

        try {
            const response = await fetch(`${USER_SERVICE}/profile?username=${username}`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            const profile = await response.json();
            if (profile.url) {
                const avatarUrl = `${ROOT}${profile.url}`;
                const userAvatar = document.getElementById('userAvatar');
                if (userAvatar) {
                    userAvatar.src = avatarUrl;
                }
                const welcomeMessage = document.getElementById('welcome_msg');
                if (welcomeMessage) {
                    welcomeMessage.innerHTML += ` ${profile.username}`;
                }
            }
        } catch (err) {
            console.log(`error: ${err}`);
        }
        // OR update current page UI
        // updateUIForLoggedInUser();
    } else {
        // Handle error case
        document.getElementById('loading').innerHTML = 'Authentication failed';
    }
});

document.getElementById('google').addEventListener('click', () => {
    window.location.href = `${AUTH_SERVICE}/login/google`;
});

// Sayfa geçiş fonksiyonları
document.getElementById('showRegisterBtn').addEventListener('click', () => {
    loginSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
});

document.getElementById('showLoginBtn').addEventListener('click', () => {
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const response = await fetch(`${AUTH_SERVICE}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    });

    const data = await response.json();

    if (response.ok) {
        console.log("login success", data);
        loginSection.classList.add('hidden');
        twoFASection.classList.remove('hidden');
        currentUserEmail = data.data.user;
    } else {
        if (data.message === "User needs to be verified") {
            currentUserEmail = data.username;
            loginSection.classList.add('hidden');
            twoFASection.classList.remove('hidden');
            return;
        }
        console.log("error", data);
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('regUsername').value;
    currentUserEmail = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    const response = await fetch(`${AUTH_SERVICE}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            username: username,
            email: currentUserEmail,
            password: password
        })
    });

    const data = await response.json();

    if (response.ok) {
        console.log("register success", data);
        registerSection.classList.add('hidden');
        twoFASection.classList.remove('hidden');

    } else {
        console.log("error", data);
    }
});

twoFAForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const verificationCode = document.getElementById('verificationCode').value;

    console.log({'mail': currentUserEmail, 'code': verificationCode});
    const response = await fetch(`${AUTH_SERVICE}/2fa/verify`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username: currentUserEmail,
            code: verificationCode
        })
    });

    const data = await response.json();

    if (response.ok) {
        console.log('succes', data);
        localStorage.setItem('token', data.token);
        twoFASection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
    } else {
        console.log('error', data);
    }
});

