// ============================================
// LOGIN/REGISTRATION SYSTEM
// Handles user authentication using localStorage
// ============================================

/* 
   USER STORAGE CONFIGURATION
   Stores all registered users in localStorage
   Format: {
       users: [
           { name, email, password, createdAt }
       ],
       currentUser: { name, email }
   }
*/
const USER_STORAGE_KEY = "sms_users";      // Key for storing all users
const CURRENT_USER_KEY = "sms_current_user"; // Key for storing logged-in user
const LOGIN_REQUIRED_KEY = "sms_login_required"; // Flag to show login modal

/* ============================================
   USER AUTHENTICATION FUNCTIONS
   ============================================ */

// Check if user is already logged in on page load
function checkLoginStatus() {
    const currentUser = localStorage.getItem(CURRENT_USER_KEY);
    
    if (currentUser) {
        // User is logged in - hide login modal, show app
        const user = JSON.parse(currentUser);
        showAppWithUser(user);
    } else {
        // No user logged in - show login modal
        showLoginModal();
    }
}

// Show login modal and hide app
function showLoginModal() {
    document.getElementById("loginModal").classList.remove("hidden");
    document.querySelector(".app").classList.add("hidden");
    document.getElementById("hamburgerBtn")?.classList.add("hidden");
}

// Show app with logged-in user info
function showAppWithUser(user) {
    document.getElementById("loginModal").classList.add("hidden");
    document.querySelector(".app").classList.remove("hidden");
    document.getElementById("hamburgerBtn")?.classList.remove("hidden");
    
    // Update header with user info
    updateHeaderUser(user);
}

// Update header to show logged-in user
function updateHeaderUser(user) {
    const headerUser = document.querySelector(".header-user");
    if (headerUser) {
        const initial = user.name.charAt(0).toUpperCase();
        headerUser.innerHTML = `
            <div class="header-user-info">
                <div class="user-avatar">${initial}</div>
                <div class="user-details">
                    <span class="user-name">${escapeHtml(user.name)}</span>
                    <span class="user-email">${escapeHtml(user.email)}</span>
                </div>
            </div>
        `;
    }
}

/* ============================================
   LOGIN FUNCTIONS
   ============================================ */

// Handle login button click
function handleLogin() {
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const errorElement = document.getElementById("loginError");
    const errorText = document.getElementById("loginErrorText");
    
    // Validate inputs
    if (!email || !password) {
        showLoginError("Please enter both email and password");
        return;
    }
    
    // Get all registered users
    const users = getUsers();
    
    // Find user with matching email and password
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Login successful - save current user
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
            name: user.name,
            email: user.email
        }));
        
        // Show success and hide login modal
        showToast("Welcome back, " + user.name + "!", "success");
        showAppWithUser(user);
        
        // Clear form
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    } else {
        // Check if email exists (different password)
        const emailExists = users.some(u => u.email === email);
        
        if (emailExists) {
            showLoginError("Incorrect password. Please try again.");
        } else {
            showLoginError("Account not found. Please create an account.");
        }
    }
}

// Show login error message
function showLoginError(message) {
    const errorElement = document.getElementById("loginError");
    const errorText = document.getElementById("loginErrorText");
    
    errorText.textContent = message;
    errorElement.classList.add("show");
    
    // Shake animation
    const loginForm = document.getElementById("loginForm");
    loginForm.style.animation = "shake 0.5s ease";
    setTimeout(() => {
        loginForm.style.animation = "";
    }, 500);
}

/* ============================================
   REGISTRATION FUNCTIONS
   ============================================ */

// Switch to registration form
function showRegisterForm() {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("registerForm").classList.remove("hidden");
    
    // Show password requirements
    document.getElementById("passwordRequirements").classList.remove("hidden");
}

// Switch back to login form
function showLoginForm() {
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("passwordRequirements").classList.add("hidden");
    
    // Clear any errors
    hideRegisterError();
}

// Close password requirements popup
function closePasswordRequirements() {
    document.getElementById("passwordRequirements").classList.add("hidden");
}

// Handle registration button click
function handleRegister() {
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("registerConfirmPassword").value;
    
    // Validate name
    if (!name) {
        showRegisterError("Please enter your full name");
        return;
    }
    
    // Validate email
    if (!email || !isValidEmail(email)) {
        showRegisterError("Please enter a valid email address");
        return;
    }
    
    // Check if email already exists
    const users = getUsers();
    if (users.some(u => u.email === email)) {
        showRegisterError("An account with this email already exists. Please login.");
        return;
    }
    
    // Validate password
    const passwordValidation = validatePassword(password, confirmPassword);
    if (!passwordValidation.isValid) {
        showRegisterError(passwordValidation.message);
        
        // Show which requirements are not met
        updatePasswordRequirements(password, confirmPassword);
        return;
    }
    
    // Create new user
    const newUser = {
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    // Add to users array
    users.push(newUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
    
    // Auto-login the new user
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
        name: name,
        email: email
    }));
    
    // Show success
    showToast("Account created successfully! Welcome, " + name + "!", "success");
    showAppWithUser(newUser);
    
    // Clear form
    clearRegisterForm();
}

// Validate password requirements
function validatePassword(password, confirmPassword) {
    // Check minimum length
    if (password.length < 6) {
        return { isValid: false, message: "Password must be at least 6 characters long" };
    }
    
    // Check if password contains at least one letter OR one number
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasLetter && !hasNumber) {
        return { isValid: false, message: "Password must contain at least one letter or number" };
    }
    
    // Check if passwords match
    if (password !== confirmPassword) {
        return { isValid: false, message: "Passwords do not match" };
    }
    
    return { isValid: true, message: "" };
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show register error
function showRegisterError(message) {
    const errorElement = document.getElementById("registerError");
    const errorText = document.getElementById("registerErrorText");
    
    errorText.textContent = message;
    errorElement.classList.add("show");
}

// Hide register error
function hideRegisterError() {
    document.getElementById("registerError").classList.remove("show");
}

// Clear register form
function clearRegisterForm() {
    document.getElementById("registerName").value = "";
    document.getElementById("registerEmail").value = "";
    document.getElementById("registerPassword").value = "";
    document.getElementById("registerConfirmPassword").value = "";
    hideRegisterError();
    
    // Reset password requirements display
    document.querySelectorAll(".requirements-list li").forEach(li => {
        li.classList.remove("valid");
    });
}

// Update password requirements display (show checkmarks)
function updatePasswordRequirements(password, confirmPassword) {
    // Check length
    const lengthReq = document.getElementById("req-length");
    if (password.length >= 6) {
        lengthReq.classList.add("valid");
    } else {
        lengthReq.classList.remove("valid");
    }
    
    // Check contains letter
    const charsReq = document.getElementById("req-chars");
    if (/[a-zA-Z]/.test(password)) {
        charsReq.classList.add("valid");
    } else {
        charsReq.classList.remove("valid");
    }
    
    // Check contains number
    const numbersReq = document.getElementById("req-numbers");
    if (/[0-9]/.test(password)) {
        numbersReq.classList.add("valid");
    } else {
        numbersReq.classList.remove("valid");
    }
    
    // Check match
    const matchReq = document.getElementById("req-match");
    if (password === confirmPassword && password.length > 0) {
        matchReq.classList.add("valid");
    } else {
        matchReq.classList.remove("valid");
    }
}

/* ============================================
   HELPER FUNCTIONS
   ============================================ */

// Get all registered users
function getUsers() {
    const users = localStorage.getItem(USER_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
}

// Get current logged-in user
function getCurrentUser() {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
}

// Logout function
function handleLogout() {
    // Remove current user from session
    localStorage.removeItem(CURRENT_USER_KEY);
    
    // Close logout modal if open
    closeLogoutModal();
    
    // Show login modal again
    showLoginModal();
    showToast("Logged out successfully!", "success");
    
    // Go to home
    setTimeout(() => {
        document.querySelector('[data-view="home"]').click();
    }, 1000);
}

// Add shake animation CSS
const style = document.createElement("style");
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-10px); }
        40%, 80% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize login check on page load
document.addEventListener("DOMContentLoaded", () => {
    checkLoginStatus();        // Check if user is logged in
    setupNavigation();
    setupEventListeners();
    setupMobileMenu();
    loadStudents();
    
    // Add real-time password validation listeners
    const registerPassword = document.getElementById("registerPassword");
    const registerConfirmPassword = document.getElementById("registerConfirmPassword");
    
    if (registerPassword) {
        registerPassword.addEventListener("input", function() {
            const password = this.value;
            const confirmPassword = registerConfirmPassword?.value || "";
            updatePasswordRequirements(password, confirmPassword);
        });
    }
    
    if (registerConfirmPassword) {
        registerConfirmPassword.addEventListener("input", function() {
            const password = registerPassword?.value || "";
            const confirmPassword = this.value;
            updatePasswordRequirements(password, confirmPassword);
        });
    }
});

// ===== LOCALSTORAGE CONFIGURATION =====
const STORAGE_KEY = "sms_students";
const DB = {
    getAll: () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
    save: (students) => localStorage.setItem(STORAGE_KEY, JSON.stringify(students)),
    add: (student) => {
        const students = DB.getAll();
        student.Id = students.length > 0 ? Math.max(...students.map(s => s.Id)) + 1 : 1;
        students.push(student);
        DB.save(students);
        return student;
    },
    update: (id, updates) => {
        const students = DB.getAll();
        const index = students.findIndex(s => s.Id == id);
        if (index !== -1) {
            students[index] = { ...students[index], ...updates };
            DB.save(students);
        }
        return index !== -1;
    },
    delete: (id) => {
        const students = DB.getAll().filter(s => s.Id != id);
        DB.save(students);
    },
    getById: (id) => DB.getAll().find(s => s.Id == id),
    search: (query) => {
        const q = query.toLowerCase();
        return DB.getAll().filter(s => 
            s.Name.toLowerCase().includes(q) || 
            s.Email.toLowerCase().includes(q) ||
            s.Course.toLowerCase().includes(q)
        );
    }
};

let deleteId = null;
let updateData = null;

/* ============================================
   MOBILE MENU FUNCTIONALITY
   Handles hamburger button to toggle sidebar
   on mobile/tablet devices
   ============================================ */
function setupMobileMenu() {
    const hamburgerBtn = document.getElementById("hamburgerBtn");    // Hamburger button element
    const sidebar = document.querySelector(".sidebar");             // Sidebar element
    const sidebarOverlay = document.getElementById("sidebarOverlay"); // Overlay element
    
    // Check if elements exist (for safety)
    if (!hamburgerBtn || !sidebar) return;
    
    // Add click event to hamburger button
    hamburgerBtn.addEventListener("click", () => {
        // Toggle active class on button for animation
        hamburgerBtn.classList.toggle("active");
        
        // Toggle active class on sidebar to show/hide
        sidebar.classList.toggle("active");
        
        // Toggle overlay visibility if it exists
        if (sidebarOverlay) {
            sidebarOverlay.classList.toggle("active");
        }
    });
    
    // Close sidebar when clicking on overlay
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", () => {
            hamburgerBtn.classList.remove("active");
            sidebar.classList.remove("active");
            sidebarOverlay.classList.remove("active");
        });
    }
    
    // Close sidebar when clicking on a nav button (mobile)
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            // Only close on mobile (when sidebar is active)
            if (window.innerWidth <= 768 && sidebar.classList.contains("active")) {
                hamburgerBtn.classList.remove("active");
                sidebar.classList.remove("active");
                if (sidebarOverlay) {
                    sidebarOverlay.classList.remove("active");
                }
            }
        });
    });
    
    // Close sidebar on window resize (when switching to desktop)
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            hamburgerBtn.classList.remove("active");
            sidebar.classList.remove("active");
            if (sidebarOverlay) {
                sidebarOverlay.classList.remove("active");
            }
        }
    });
}

/*  NAVIGATION  */
function setupNavigation() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
        if (btn.id === "logoutBtn") return;
        
        btn.addEventListener("click", () => {
            document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));

            btn.classList.add("active");
            document.getElementById(btn.dataset.view).classList.add("active");
        });
    });
}

/*  EVENT LISTENER*/
function setupEventListeners() {
    // Add student form
    document.getElementById("addForm").addEventListener("submit", handleAddStudent);
    
    // Update form
    document.getElementById("updateForm").addEventListener("submit", handleUpdateSubmit);
    
    // Delete modal
    document.getElementById("confirmDelete").addEventListener("click", handleDeleteConfirm);
    document.getElementById("cancelDelete").addEventListener("click", closeDeleteModal);
    
    // Update confirmation modal
    document.getElementById("confirmUpdateBtn").addEventListener("click", confirmUpdate);
    document.getElementById("cancelUpdateBtn").addEventListener("click", closeUpdateConfirmModal);
    
    // Logout
    document.getElementById("logoutBtn").addEventListener("click", openLogoutModal);
    document.getElementById("confirmLogout").addEventListener("click", handleLogout);
    document.getElementById("cancelLogout").addEventListener("click", closeLogoutModal);
    
    // Close modals on outside click
    document.getElementById("deleteModal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("deleteModal")) closeDeleteModal();
    });
    
    document.getElementById("updateConfirmModal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("updateConfirmModal")) closeUpdateConfirmModal();
    });
    
    document.getElementById("logoutModal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("logoutModal")) closeLogoutModal();
    });
}

/*  LOAD STUDENTS FROM STORAGE  */
function loadStudents() {
    try {
        const students = DB.getAll();
        console.log("Students loaded from localStorage:", students);
        
        renderTable(students);
        updateStats(students);
        
        if (students.length > 0) {
            showToast(`Loaded ${students.length} student(s) from local storage`, "success");
        }
    } catch (error) {
        console.error("Error loading students:", error);
        showToast("Error loading students from storage!", "error");
    }
}

/*  UPDATE STATS  */
function updateStats(students) {
    const total = students.length;
    const avgPercentage = total > 0 
        ? Math.round(students.reduce((sum, s) => sum + (s.Percentage || 0), 0) / total)
        : 0;
    
    // Get unique courses
    const courses = new Set(students.map(s => s.Course).filter(c => c));
    const totalCourses = courses.size;
    
    document.getElementById("totalStudents").textContent = total;
    document.getElementById("avgMarks").textContent = avgPercentage + "%";
    document.getElementById("totalCourses").textContent = totalCourses;
}

/* RENDER TABLE  */
function renderTable(students) {
    const table = document.getElementById("studentTable");
    table.innerHTML = "";

    if (!students || students.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <i class="fas fa-inbox"></i> No students found in database
                </td>
            </tr>
        `;
        return;
    }

    students.forEach(student => {
        const percentClass = getPercentClass(student.Percentage);
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>#${student.Id}</strong></td>
            <td>${escapeHtml(student.Name)}</td>
            <td>${escapeHtml(student.Email)}</td>
            <td>${escapeHtml(student.Course)}</td>
            <td><span class="year-badge">Year ${student.Year}</span></td>
            <td><span class="marks-badge ${percentClass}">${student.Percentage}%</span></td>
            <td>
                <div class="action-btns">
                    <button class="btn-edit" onclick="openUpdateView(${student.Id}, '${escapeHtml(student.Name)}', '${escapeHtml(student.Email)}', '${escapeHtml(student.Course)}', ${student.Year}, ${student.Percentage})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="openDeleteModal(${student.Id}, '${escapeHtml(student.Name)}', '${escapeHtml(student.Email)}', '${escapeHtml(student.Course)}', ${student.Year}, ${student.Percentage})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        table.appendChild(row);
    });
}

function getPercentClass(percentage) {
    if (percentage >= 80) return "high";
    if (percentage >= 50) return "medium";
    return "low";
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/*  ADD STUDENT  */
function handleAddStudent(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const course = document.getElementById("course").value.trim();
    const year = parseInt(document.getElementById("year").value);
    const percentage = parseInt(document.getElementById("percentage").value);

    if (!name || !email || !course || isNaN(year) || isNaN(percentage)) {
        showToast("Please fill all fields correctly!", "error");
        return;
    }

    const student = { Name: name, Email: email, Course: course, Year: year, Percentage: percentage };

    try {
        DB.add(student);
        showSuccessModal("Student Added!", `New student "${name}" has been added successfully.`);
        e.target.reset();
        
        setTimeout(() => {
            document.querySelector('[data-view="dashboard"]').click();
            loadStudents();
        }, 2000);
    } catch (error) {
        console.error("Error adding student:", error);
        showToast("Error adding student!", "error");
    }
}

/* UPDATE STUDENT  */
function openUpdateView(id, name, email, course, year, percentage) {
    // Switch to update view
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.querySelector('[data-view="updateStudent"]').classList.add("active");
    document.getElementById("updateStudent").classList.add("active");

    // Show form, hide search
    document.getElementById("searchSection").classList.add("hidden");
    document.getElementById("updateFormContainer").classList.remove("hidden");

    // Fill form
    document.getElementById("updateId").value = id;
    document.getElementById("updateName").value = name;
    document.getElementById("updateEmail").value = email;
    document.getElementById("updateCourse").value = course;
    document.getElementById("updateYear").value = year;
    document.getElementById("updatePercentage").value = percentage;

    document.getElementById("searchUpdateId").value = "";
    document.getElementById("searchUpdateName").value = "";
    document.getElementById("updateResults").innerHTML = "";
}

async function searchForUpdate() {
    const searchId = document.getElementById("searchUpdateId").value.trim();
    const searchName = document.getElementById("searchUpdateName").value.trim();
    
    if (!searchId && !searchName) {
        showToast("Please enter Student ID or Name!", "warning");
        return;
    }

    try {
        let students = [];
        
        if (searchId) {
            // Search by ID
            const student = DB.getById(parseInt(searchId));
            if (student) students = [student];
        } else if (searchName) {
            // Search by name
            students = DB.search(searchName);
        }
        
        const resultsDiv = document.getElementById("updateResults");
        resultsDiv.classList.remove("hidden");
        resultsDiv.innerHTML = "";

        if (!students || students.length === 0) {
            resultsDiv.innerHTML = '<p style="padding: 20px; text-align: center; color: #64748b;">No student found with this ID or Name</p>';
            return;
        }

        resultsDiv.innerHTML = '<div class="results-header">Search Result:</div>';
        
        students.forEach(student => {
            const item = document.createElement("div");
            item.className = "search-result-item";
            item.innerHTML = `
                <div class="student-details">
                    <span><strong>ID:</strong> #${student.Id}</span>
                    <span><strong>Name:</strong> ${escapeHtml(student.Name)}</span>
                    <span><strong>Email:</strong> ${escapeHtml(student.Email)}</span>
                    <span><strong>Course:</strong> ${escapeHtml(student.Course)}</span>
                    <span><strong>Year:</strong> ${student.Year}</span>
                    <span><strong>Percentage:</strong> ${student.Percentage}%</span>
                </div>
                <button class="btn-edit" onclick="openUpdateView(${student.Id}, '${escapeHtml(student.Name)}', '${escapeHtml(student.Email)}', '${escapeHtml(student.Course)}', ${student.Year}, ${student.Percentage})">
                    <i class="fas fa-edit"></i> Edit
                </button>
            `;
            resultsDiv.appendChild(item);
        });
    } catch (error) {
        console.error("Error searching:", error);
        showToast("Error searching student!", "error");
    }
}

function handleUpdateSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("updateId").value;
    if (!id) {
        showToast("No student selected!", "error");
        return;
    }
    
    updateData = {
        name: document.getElementById("updateName").value.trim(),
        email: document.getElementById("updateEmail").value.trim(),
        course: document.getElementById("updateCourse").value.trim(),
        year: parseInt(document.getElementById("updateYear").value),
        percentage: parseInt(document.getElementById("updatePercentage").value)
    };
    
    // Show confirmation modal
    document.getElementById("confirmUpdateId").textContent = id;
    document.getElementById("confirmUpdateName").textContent = updateData.name;
    document.getElementById("confirmUpdateEmail").textContent = updateData.email;
    document.getElementById("confirmUpdateCourse").textContent = updateData.course;
    document.getElementById("confirmUpdateYear").textContent = "Year " + updateData.year;
    document.getElementById("confirmUpdatePercentage").textContent = updateData.percentage + "%";
    
    document.getElementById("updateConfirmModal").classList.remove("hidden");
}

function confirmUpdate() {
    if (!updateData) return;
    
    const id = parseInt(document.getElementById("updateId").value);
    
    try {
        const success = DB.update(id, {
            Name: updateData.name,
            Email: updateData.email,
            Course: updateData.course,
            Year: updateData.year,
            Percentage: updateData.percentage
        });

        if (success) {
            closeUpdateConfirmModal();
            document.getElementById("updateFormContainer").classList.add("hidden");
            document.getElementById("searchSection").classList.remove("hidden");
            showSuccessModal("Student Updated!", `Student ID #${id} has been updated successfully.`);
            loadStudents();
            updateData = null;
        } else {
            showToast("Error updating student!", "error");
        }
    } catch (error) {
        console.error("Error updating student:", error);
        showToast("Error updating student!", "error");
    }
}

function closeUpdateConfirmModal() {
    document.getElementById("updateConfirmModal").classList.add("hidden");
    updateData = null;
}

function cancelUpdate() {
    document.getElementById("updateFormContainer").classList.add("hidden");
    document.getElementById("searchSection").classList.remove("hidden");
    document.getElementById("searchUpdateId").value = "";
    document.getElementById("searchUpdateName").value = "";
    document.getElementById("updateResults").innerHTML = "";
    document.getElementById("updateResults").classList.add("hidden");
}

/*  DELETE STUDENT  */
function openDeleteModal(id, name, email, course, year, percentage) {
    deleteId = id;
    document.getElementById("deleteId").textContent = id;
    document.getElementById("deleteName").textContent = name;
    document.getElementById("deleteEmail").textContent = email;
    document.getElementById("deleteCourse").textContent = course;
    document.getElementById("deleteYear").textContent = "Year " + year;
    document.getElementById("deletePercentage").textContent = percentage + "%";
    document.getElementById("deleteModal").classList.remove("hidden");
}

function handleDeleteConfirm() {
    if (!deleteId) return;

    try {
        DB.delete(deleteId);
        closeDeleteModal();
        showSuccessModal("Student Deleted!", `Student ID #${deleteId} has been deleted successfully.`);
        loadStudents();
        deleteId = null;
    } catch (error) {
        console.error("Error deleting student:", error);
        showToast("Error deleting student!", "error");
    }
}

function closeDeleteModal() {
    document.getElementById("deleteModal").classList.add("hidden");
    deleteId = null;
}

async function searchForDelete() {
    const searchId = document.getElementById("searchDeleteId").value.trim();
    const searchName = document.getElementById("searchDeleteName").value.trim();
    
    if (!searchId && !searchName) {
        showToast("Please enter Student ID or Name!", "warning");
        return;
    }

    try {
        let students = [];
        
        if (searchId) {
            // Search by ID
            const student = DB.getById(parseInt(searchId));
            if (student) students = [student];
        } else if (searchName) {
            // Search by name
            students = DB.search(searchName);
        }
        
        const resultsDiv = document.getElementById("deleteResults");
        resultsDiv.classList.remove("hidden");
        resultsDiv.innerHTML = "";

        if (!students || students.length === 0) {
            resultsDiv.innerHTML = '<p style="padding: 20px; text-align: center; color: #64748b;">No student found with this ID or Name</p>';
            return;
        }

        resultsDiv.innerHTML = '<div class="results-header">Search Result:</div>';
        
        students.forEach(student => {
            const item = document.createElement("div");
            item.className = "search-result-item";
            item.innerHTML = `
                <div class="student-details">
                    <span><strong>ID:</strong> #${student.Id}</span>
                    <span><strong>Name:</strong> ${escapeHtml(student.Name)}</span>
                    <span><strong>Email:</strong> ${escapeHtml(student.Email)}</span>
                    <span><strong>Course:</strong> ${escapeHtml(student.Course)}</span>
                    <span><strong>Year:</strong> ${student.Year}</span>
                    <span><strong>Percentage:</strong> ${student.Percentage}%</span>
                </div>
                <button class="btn-delete" onclick="openDeleteModal(${student.Id}, '${escapeHtml(student.Name)}', '${escapeHtml(student.Email)}', '${escapeHtml(student.Course)}', ${student.Year}, ${student.Percentage})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            `;
            resultsDiv.appendChild(item);
        });
    } catch (error) {
        console.error("Error searching:", error);
        showToast("Error searching student!", "error");
    }
}

/*  LOGOUT  */
function openLogoutModal() {
    document.getElementById("logoutModal").classList.remove("hidden");
}

function closeLogoutModal() {
    document.getElementById("logoutModal").classList.add("hidden");
}

/*  GO TO DASHBOARD  */
function goToDashboard() {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    
    document.querySelector('[data-view="dashboard"]').classList.add("active");
    document.getElementById("dashboard").classList.add("active");
    
    loadStudents();
}

/*  SUCCESS MODAL  */
function showSuccessModal(title, message) {
    document.getElementById("successTitle").textContent = title;
    document.getElementById("successMessage").textContent = message;
    document.getElementById("successModal").classList.remove("hidden");
}

function closeSuccessModal() {
    document.getElementById("successModal").classList.add("hidden");
}

/*  TOAST NOTIFICATION  */
function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let icon = "check-circle";
    if (type === "error") icon = "exclamation-circle";
    if (type === "warning") icon = "exclamation-triangle";
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideInRight 0.4s ease reverse";
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}
