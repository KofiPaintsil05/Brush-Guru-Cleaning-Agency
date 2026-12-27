
(() => {
  const $ = (selector) => document.querySelector(selector);
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const authCard = $("#authCard");
  const dashboard = $("#dashboard");
  const loginTab = $("#loginTab");
  const registerTab = $("#registerTab");
  const loginPanel = $("#loginPanel");
  const registerPanel = $("#registerPanel");

  function showPanel(which) {
    const registering = which === "register";
    loginPanel.hidden = registering;
    registerPanel.hidden = !registering;
    loginTab.classList.toggle("active", !registering);
    registerTab.classList.toggle("active", registering);
    loginTab.setAttribute("aria-selected", String(!registering));
    registerTab.setAttribute("aria-selected", String(registering));
  }

  loginTab?.addEventListener("click", () => showPanel("login"));
  registerTab?.addEventListener("click", () => showPanel("register"));
  document.querySelectorAll("[data-switch]").forEach(button =>
    button.addEventListener("click", () => showPanel(button.dataset.switch))
  );

  function feedback(element, message, success = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("success", success);
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || `Request failed (${response.status})`);
    return data;
  }

  function setDashboard(user, bookings = []) {
    authCard.hidden = true;
    dashboard.hidden = false;
    $("#customerName").textContent = (user.name || "Customer").trim().split(/\s+/)[0];
    $("#profileDetails").textContent = [user.name, user.email, user.phone].filter(Boolean).join(" · ") || "Profile details unavailable.";
    $("#totalBookings").textContent = bookings.length;
    const upcoming = bookings.filter(b => !["completed", "cancelled"].includes(String(b.status || "").toLowerCase()));
    const completed = bookings.filter(b => String(b.status || "").toLowerCase() === "completed");
    $("#upcomingBookings").textContent = upcoming.length;
    $("#completedBookings").textContent = completed.length;

    const rows = $("#bookingRows");
    rows.replaceChildren();
    if (!bookings.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4;
      td.className = "empty-bookings";
      td.textContent = "You do not have any bookings yet. Choose a service to make your first booking.";
      tr.append(td);
      rows.append(tr);
    } else {
      bookings.forEach(booking => {
        const tr = document.createElement("tr");
        [booking.service, booking.date, booking.time, booking.status || "Pending"].forEach((value, index) => {
          const td = document.createElement("td");
          if (index === 3) {
            const badge = document.createElement("span");
            badge.className = "booking-status";
            badge.textContent = value;
            td.append(badge);
          } else td.textContent = value || "—";
          tr.append(td);
        });
        rows.append(tr);
      });
    }
    $("#dashboardFeedback").textContent = "Your account is connected.";
  }

  async function loadCurrentUser() {
    try {
      const data = await api("/api/auth/me", { method: "GET", headers: {} });
      const user = data.user || data;
      let bookings = [];
      try {
        const bookingData = await api("/api/bookings/my", { method: "GET", headers: {} });
        bookings = bookingData.bookings || [];
      } catch (_) {
        $("#dashboardFeedback").textContent = "You are signed in, but your booking list is not available yet.";
      }
      setDashboard(user, bookings);
    } catch (_) {
      // No active session: show the sign-in/create-account panel.
      authCard.hidden = false;
      dashboard.hidden = true;
    }
  }

  $("#loginForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const target = $("#loginFeedback");
    feedback(target, "Signing you in…");
    try {
      await api("/api/auth/login", { method: "POST", body: JSON.stringify(values) });
      await loadCurrentUser();
    } catch (error) {
      feedback(target, error.message.includes("Failed to fetch")
        ? "The account service is not connected yet. The backend will be added in the next mission."
        : error.message);
    }
  });

  $("#registerForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const target = $("#registerFeedback");
    if (values.password !== values.confirmPassword) {
      feedback(target, "Your passwords do not match.");
      return;
    }
    if (values.password.length < 8) {
      feedback(target, "Use a password with at least 8 characters.");
      return;
    }
    delete values.confirmPassword;
    feedback(target, "Creating your account…");
    try {
      await api("/api/auth/register", { method: "POST", body: JSON.stringify(values) });
      feedback(target, "Account created. You can now sign in.", true);
      form.reset();
      showPanel("login");
    } catch (error) {
      feedback(target, error.message.includes("Failed to fetch")
        ? "The account service is not connected yet. The backend will be added in the next mission."
        : error.message);
    }
  });

  $("#logoutButton")?.addEventListener("click", async () => {
    try { await api("/api/auth/logout", { method: "POST", body: JSON.stringify({}) }); }
    catch (_) { /* Clear the local view even if the server session has expired. */ }
    dashboard.hidden = true;
    authCard.hidden = false;
    showPanel("login");z
  });

  loadCurrentUser();
})();
