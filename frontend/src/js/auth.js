// ========================================
// Authentication Page Logic
// ========================================

// Helper function to get dashboard URL based on role
const getDashboardUrl = (role) => {
    switch (role) {
        case 'admin':
        case 'super_admin':
        case 'club_admin':
            return '../pages/dashboard_admin.html';
        case 'student':
        default:
            return '../pages/dashboard_students.html';
    }
};

// Login Page
if (window.location.pathname.includes('login.html')) {
    // Check if already logged in (but skip if user was redirected from landing page)
    const urlParams = new URLSearchParams(window.location.search);
    const currentUser = getCurrentUser();

    if (isAuthenticated() && !urlParams.get('redirected') && currentUser) {
        const dashboardUrl = getDashboardUrl(currentUser.role);
        window.location.href = dashboardUrl;
    }

    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await api.auth.login({ email, password });

                // Save token and user data
                setAuthToken(response.token);
                setCurrentUser(response.user);

                showToast('Login successful! Redirecting...', 'success');

                // Redirect based on user role
                const dashboardUrl = getDashboardUrl(response.user.role);

                setTimeout(() => {
                    window.location.href = dashboardUrl;
                }, 1000);

            } catch (error) {
                showToast(error.message || 'Login failed. Please check your credentials.', 'danger');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}

// Register Page
if (window.location.pathname.includes('register.html')) {
    // Check if already logged in (but skip if user was redirected from landing page)
    const urlParams = new URLSearchParams(window.location.search);
    const currentUser = getCurrentUser();

    if (isAuthenticated() && !urlParams.get('redirected') && currentUser) {
        const dashboardUrl = getDashboardUrl(currentUser.role);
        window.location.href = dashboardUrl;
    }

    const registerForm = document.getElementById('registerForm');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';

            // Get form data
            const formData = {
                email: document.getElementById('email').value,
                student_id: document.getElementById('student_id').value,
                password: document.getElementById('password').value,
                first_name: document.getElementById('first_name').value,
                last_name: document.getElementById('last_name').value,
                phone_number: document.getElementById('phone_number').value,
                department: document.getElementById('department').value,
                year_of_study: parseInt(document.getElementById('year_of_study').value)
            };

            // Password confirmation check
            const confirmPassword = document.getElementById('confirm_password').value;
            if (formData.password !== confirmPassword) {
                showToast('Passwords do not match', 'danger');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                return;
            }

            try {
                const response = await api.auth.register(formData);

                showToast('Account created successfully! Please log in with your credentials.', 'success');

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);

            } catch (error) {
                showToast(error.message || 'Registration failed. Please try again.', 'danger');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });

        // Real-time password match validation
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirm_password');

        confirmPassword.addEventListener('input', () => {
            if (confirmPassword.value && password.value !== confirmPassword.value) {
                confirmPassword.classList.add('error');
            } else {
                confirmPassword.classList.remove('error');
            }
        });
    }
}