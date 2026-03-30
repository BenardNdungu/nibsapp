/* ========================================
   Login Page Script
   ======================================== */

// Password toggle
const eyeToggle = document.getElementById('eyeToggle');
const eyeIcon = document.getElementById('eyeIcon');
const passInput = document.getElementById('password');

if (eyeToggle) {
    eyeToggle.addEventListener('click', () => {
        const isText = passInput.type === 'text';
        passInput.type = isText ? 'password' : 'text';
        eyeIcon.className = isText ? 'fas fa-eye' : 'fas fa-eye-slash';
    });
}

/* ── Toast helper ── */
let toastTimer;
function showToast(msg, type = 'error') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');
    const icon = toast.querySelector('.toast-icon');

    toast.className = `toast ${type}`;
    toastMsg.textContent = msg;
    icon.className = type === 'success'
        ? 'toast-icon fas fa-circle-check'
        : 'toast-icon fas fa-circle-exclamation';

    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
}

/* ── Field validation helpers ── */
function setFieldValid(fieldId, errorId, inputEl) {
    document.getElementById(fieldId).querySelector('.field-input').classList.remove('invalid');
    document.getElementById(errorId).classList.remove('visible');
}

function setFieldInvalid(fieldId, errorId) {
    document.getElementById(fieldId).querySelector('.field-input').classList.add('invalid');
    document.getElementById(errorId).classList.add('visible');
}

/* ── Form submit ── */
const form = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        let valid = true;

        /* email */
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFieldInvalid('emailField', 'emailError');
            valid = false;
        } else {
            setFieldValid('emailField', 'emailError');
        }

        /* password */
        if (!password || password.length < 6) {
            setFieldInvalid('passwordField', 'passwordError');
            valid = false;
        } else {
            setFieldValid('passwordField', 'passwordError');
        }

        if (!valid) {
            showToast('Please fix the errors above.', 'error');
            return;
        }

        /* loading state */
        loginBtn.classList.add('loading');
        loginBtn.disabled = true;

        try {
            /* ── Replace this block with your actual API call ── */
            await new Promise(r => setTimeout(r, 1600)); // simulate network
            showToast('Login successful! Redirecting…', 'success');
            setTimeout(() => window.location.href = '../pages/dashboard_students.html', 1400);
            /* ── End of demo block ── */
        } catch (err) {
            showToast('Invalid credentials. Please try again.', 'error');
            loginBtn.classList.remove('loading');
            loginBtn.disabled = false;
        }
    });
}

/* ── Clear validation on input ── */
if (document.getElementById('email')) {
    document.getElementById('email').addEventListener('input', () =>
        setFieldValid('emailField', 'emailError'));
}

if (document.getElementById('password')) {
    document.getElementById('password').addEventListener('input', () =>
        setFieldValid('passwordField', 'passwordError'));
}
