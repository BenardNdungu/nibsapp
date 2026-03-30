/* ========================================
   Register Page Script
   ======================================== */

// State
let currentStep = 1;
const totalSteps = 3;
let termsAccepted = false;

// Step progress data
const stepMeta = [
    { label: 'Step 1 of 3', frac: 'Personal Details', fill: 33 },
    { label: 'Step 2 of 3', frac: 'Academic Info', fill: 66 },
    { label: 'Step 3 of 3', frac: 'Secure Account', fill: 100 },
];

// Navigate
function goToStep(n) {
    if (n > currentStep && !validateStep(currentStep)) return;

    document.getElementById(`step-${currentStep}`).classList.remove('active');
    updateSidebar(currentStep, n > currentStep ? 'done' : '');

    currentStep = n;
    document.getElementById(`step-${n}`).classList.add('active');
    updateSidebar(n, 'active');

    const m = stepMeta[n - 1];
    document.getElementById('progressLabel').textContent = m.label;
    document.getElementById('progressFraction').textContent = m.frac;
    document.getElementById('progressFill').style.width = m.fill + '%';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateSidebar(step, state) {
    const el = document.getElementById(`sidebar-step-${step}`);
    if (!el) return;
    el.classList.remove('active', 'done');
    if (state) el.classList.add(state);
}

// Validation
function validateStep(step) {
    let ok = true;
    if (step === 1) {
        ok = check('first_name', v => v.trim().length > 0) && ok;
        ok = check('last_name', v => v.trim().length > 0) && ok;
        ok = check('email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) && ok;
    }
    if (step === 2) {
        ok = check('student_id', v => v.trim().length > 0) && ok;
        ok = checkSelect('department') && ok;
        ok = checkSelect('year_of_study') && ok;
    }
    if (!ok) showToast('Please fill in the required fields.', 'error');
    return ok;
}

function check(id, fn) {
    const el = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    const val = el.value;
    if (!fn(val)) {
        el.classList.add('invalid'); el.classList.remove('valid');
        if (err) err.classList.add('visible');
        return false;
    }
    el.classList.remove('invalid'); el.classList.add('valid');
    if (err) err.classList.remove('visible');
    return true;
}

function checkSelect(id) {
    const el = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (!el.value) {
        if (err) err.classList.add('visible');
        return false;
    }
    if (err) err.classList.remove('visible');
    return true;
}

// Terms toggle
function toggleTerms() {
    termsAccepted = !termsAccepted;
    const box = document.getElementById('termsBox');
    if (termsAccepted) {
        box.classList.add('checked');
    } else {
        box.classList.remove('checked');
    }
    document.getElementById('err-terms').classList.remove('visible');
}

// Password eye toggles
function setupEye(btnId, inputId) {
    document.getElementById(btnId).addEventListener('click', () => {
        const inp = document.getElementById(inputId);
        const icon = document.getElementById(btnId).querySelector('i');
        const isText = inp.type === 'text';
        inp.type = isText ? 'password' : 'text';
        icon.className = isText ? 'fas fa-eye' : 'fas fa-eye-slash';
    });
}

setupEye('eye1', 'password');
setupEye('eye2', 'confirm_password');

// Password strength
document.getElementById('password').addEventListener('input', function () {
    const pw = this.value;
    const wrap = document.getElementById('strengthWrap');
    wrap.style.display = pw ? 'block' : 'none';

    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
    const labels = ['Too weak', 'Fair', 'Good', 'Strong 🔒'];
    const bars = ['sb1', 'sb2', 'sb3', 'sb4'];

    bars.forEach((id, i) => {
        document.getElementById(id).style.background = i < score ? colors[score - 1] : 'rgba(0,0,0,.1)';
    });

    document.getElementById('strengthLabel').textContent = labels[score - 1] || 'Too weak';
    document.getElementById('strengthLabel').style.color = colors[score - 1] || '#ef4444';
});

// Submit
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    const pw = document.getElementById('password').value;
    const cpw = document.getElementById('confirm_password').value;

    if (pw.length < 8) {
        document.getElementById('password').classList.add('invalid');
        document.getElementById('err-password').classList.add('visible');
        return;
    }

    if (pw !== cpw) {
        document.getElementById('confirm_password').classList.add('invalid');
        document.getElementById('err-confirm_password').classList.add('visible');
        showToast('Passwords do not match.', 'error');
        return;
    }

    if (!termsAccepted) {
        document.getElementById('err-terms').classList.add('visible');
        showToast('Please accept the Terms of Service.', 'error');
        return;
    }

    const btn = document.getElementById('submitBtn');
    btn.classList.add('loading');
    btn.disabled = true;

    try {
        /* ── Replace with real API call ── */
        await new Promise(r => setTimeout(r, 2000));

        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('progressHeader').style.display = 'none';
        document.getElementById('successScreen').classList.add('show');

        // update all sidebar steps to done
        [1, 2, 3].forEach(s => updateSidebar(s, 'done'));
    } catch (err) {
        showToast('Registration failed. Please try again.', 'error');
        btn.classList.remove('loading');
        btn.disabled = false;
    }
});

// Clear error on input
['first_name', 'last_name', 'email', 'phone_number', 'student_id', 'password', 'confirm_password'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
        el.classList.remove('invalid');
        const err = document.getElementById('err-' + id);
        if (err) err.classList.remove('visible');
    });
});

// Toast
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
