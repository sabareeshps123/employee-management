const API_BASE = "http://127.0.0.1:8080/api";

document.addEventListener("DOMContentLoaded", () => {
  // === Helpers: Token Management ===
  function saveTokens(tokens) {
    localStorage.setItem("access", tokens.access);
    localStorage.setItem("refresh", tokens.refresh);
  }
  function clearTokens() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
  }
  function getAccessToken() {
    return localStorage.getItem("access");
  }

  // === Login ===
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value;
      const password = document.getElementById("login-password").value;

      try {
        const res = await axios.post(`${API_BASE}/auth/login/`, {
          username,
          password,
        });

        saveTokens(res.data);

        // fetch profile to get username/email
        const profileRes = await axios.get(`${API_BASE}/auth/profile/`, {
          headers: { Authorization: `Bearer ${res.data.access}` },
        });

        localStorage.setItem("username", profileRes.data.username);

        loginForm.reset();
        window.location.href = "dashboard.html"; // redirect to dashboard
      } catch (err) {
        console.error(err);
        document.getElementById("login-error").innerText =
          "Invalid credentials";
      }
    });
  }

  // === Register ===
  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = {
        username: document.getElementById("register-username").value,
        email: document.getElementById("register-email").value,
        first_name: document.getElementById("register-firstname").value,
        last_name: document.getElementById("register-lastname").value,
        password: document.getElementById("register-password").value,
        password2: document.getElementById("register-password2").value,
      };

      try {
        await axios.post(`${API_BASE}/auth/register/`, data);

        registerForm.reset();
        document.getElementById("register-error").style.color = "green";
        document.getElementById("register-error").innerText =
          "Registration successful. Please login.";

        // Switch back to login
        setTimeout(() => {
          document.getElementById("register-section").style.display = "none";
          document.getElementById("login-section").style.display = "block";
          document.getElementById("register-error").innerText = "";
        }, 1500);
      } catch (err) {
        console.error(err);
        document.getElementById("register-error").style.color = "red";
        document.getElementById("register-error").innerText =
          "Registration failed.";
      }
    });
  }

  // === Profile Display (for dashboard.html) ===
  async function showProfile() {
    const token = getAccessToken();
    if (!token) return;

    try {
      const res = await axios.get(`${API_BASE}/auth/profile/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // update navbar username if exists
      const profileName = document.getElementById("profile-name");
      if (profileName) {
        profileName.innerText = res.data.username;
      }

      localStorage.setItem("username", res.data.username);
    } catch (err) {
      console.error("Profile fetch failed", err);
      clearTokens();
      window.location.href = "index.html"; // back to login
    }
  }

  // === Logout (works on both index & dashboard) ===
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearTokens();
      window.location.href = "index.html"; // redirect to login
    });
  }

  // === Toggle Login/Register (only on index.html) ===
  const showRegisterBtn = document.getElementById("show-register");
  const showLoginBtn = document.getElementById("show-login");

  if (showRegisterBtn) {
    showRegisterBtn.addEventListener("click", () => {
      document.getElementById("login-section").style.display = "none";
      document.getElementById("register-section").style.display = "block";
    });
  }
  if (showLoginBtn) {
    showLoginBtn.addEventListener("click", () => {
      document.getElementById("register-section").style.display = "none";
      document.getElementById("login-section").style.display = "block";
    });
  }

  // === Auto-run on load ===
  showProfile();
});
