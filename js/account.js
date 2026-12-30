
(() => {

    // ==================================================
    // 1. GENERAL CONFIGURATION
    // ==================================================

    // Short helper for selecting HTML elements.
    const $ = (selector) => document.querySelector(selector);

    // Address of our local Express backend.
    const API_BASE_URL = "http://127.0.0.1:5000";

    // Automatically update the copyright year.
    const year = $("#year");
    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // ==================================================
    // 2. SELECT IMPORTANT HTML ELEMENTS
    // ==================================================

    const authCard = $("#authCard");
    const dashboard = $("#dashboard");

    const loginTab = $("#loginTab");
    const registerTab = $("#registerTab");

    const loginPanel = $("#loginPanel");
    const registerPanel = $("#registerPanel");


    // ==================================================
    // 3. SWITCH BETWEEN LOGIN AND REGISTRATION
    // ==================================================

    function showPanel(which) {

        // Determine which panel should be visible.
        const registering = which === "register";

        loginPanel.hidden = registering;
        registerPanel.hidden = !registering;

        // Update active tab styling.
        loginTab.classList.toggle("active", !registering);
        registerTab.classList.toggle("active", registering);

        // Update accessibility attributes.
        loginTab.setAttribute("aria-selected", String(!registering));
        registerTab.setAttribute("aria-selected", String(registering));
    }

    // Tab button events.
    loginTab?.addEventListener("click", () => showPanel("login"));

    registerTab?.addEventListener("click", () => showPanel("register"));

    // Switch links inside the forms.
    document.querySelectorAll("[data-switch]").forEach(button => {
        button.addEventListener("click", () => {
            showPanel(button.dataset.switch);
        });
    });


    // ==================================================
    // 4. DISPLAY FORM FEEDBACK
    // ==================================================

    function feedback(element, message, success = false) {

        if (!element) return;

        element.textContent = message;

        // Apply success styling when appropriate.
        element.classList.toggle("success", success);
    }


    // ==================================================
    // 5. API HELPER FUNCTION
    // ==================================================

    // This function handles communication with our backend.
    async function api(path, options = {}) {

        const headers = {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(options.headers || {})
        };

        const response = await fetch(`${API_BASE_URL}${path}`, {

            ...options,

            // Important: allows authentication cookies to travel
            // between the frontend and backend.
            credentials: "include",

            headers
        });

        // Convert the backend response into JavaScript data.
        const data = await response.json().catch(() => ({}));

        // Handle unsuccessful HTTP responses.
        if (!response.ok) {
            throw new Error(
                data.message ||
                data.error ||
                `Request failed (${response.status})`
            );
        }

        return data;
    }


    // ==================================================
    // 6. UPDATE THE CUSTOMER DASHBOARD
    // ==================================================

    function setDashboard(user, bookings = []) {

        // Hide authentication forms and show dashboard.
        authCard.hidden = true;
        dashboard.hidden = false;

        // Our backend returns full_name.
        const fullName = user.full_name || user.name || "Customer";

        // Display customer's first name.
        $("#customerName").textContent =
            fullName.trim().split(/\s+/)[0];

        // Display customer's saved details.
        $("#profileDetails").textContent =
            [fullName, user.email, user.phone]
                .filter(Boolean)
                .join(" · ") || "Profile details unavailable.";


        // ----------------------------------------------
        // Calculate booking statistics.
        // ----------------------------------------------

        $("#totalBookings").textContent = bookings.length;

        const upcoming = bookings.filter(booking =>
            !["completed", "cancelled"].includes(
                String(booking.status || "").toLowerCase()
            )
        );

        const completed = bookings.filter(booking =>
            String(booking.status || "").toLowerCase() === "completed"
        );

        $("#upcomingBookings").textContent = upcoming.length;

        $("#completedBookings").textContent = completed.length;


        // ----------------------------------------------
        // Populate the booking history table.
        // ----------------------------------------------

        const rows = $("#bookingRows");

        // Remove existing table rows.
        rows.replaceChildren();

        if (!bookings.length) {

            // Display a message when no bookings exist.
            const tr = document.createElement("tr");
            const td = document.createElement("td");

            td.colSpan = 4;
            td.className = "empty-bookings";

            td.textContent =
                "You do not have any bookings yet. Choose a service to make your first booking.";

            tr.append(td);
            rows.append(tr);

        } else {

            // Display each booking.
            bookings.forEach(booking => {

                const tr = document.createElement("tr");

                const values = [
                    booking.service,
                    booking.date,
                    booking.time,
                    booking.status || "Pending"
                ];

                values.forEach((value, index) => {

                    const td = document.createElement("td");

                    if (index === 3) {

                        // Create a status badge.
                        const badge = document.createElement("span");

                        badge.className = "booking-status";
                        badge.textContent = value;

                        td.append(badge);

                    } else {

                        td.textContent = value || "—";
                    }

                    tr.append(td);
                });

                rows.append(tr);
            });
        }

        $("#dashboardFeedback").textContent =
            "Your account is connected.";
    }


    // ==================================================
    // 7. LOAD CURRENT CUSTOMER SESSION
    // ==================================================

    async function loadCurrentUser() {

        try {

            // Ask backend to identify the logged-in customer.
            const data = await api("/api/auth/me", {
                method: "GET"
            });

            const user = data.user || data;

            let bookings = [];

            try {

                // Retrieve customer's bookings.
                // This endpoint will need to be implemented separately.
                const bookingData = await api("/api/bookings/my", {
                    method: "GET"
                });

                bookings = bookingData.bookings || [];

            } catch (_) {

                $("#dashboardFeedback").textContent =
                    "You are signed in, but your booking list is not available yet.";
            }

            // Display customer dashboard.
            setDashboard(user, bookings);

        } catch (_) {

            // No valid login session: show authentication forms.
            authCard.hidden = false;
            dashboard.hidden = true;
        }
    }


    // ==================================================
    // 8. CUSTOMER LOGIN
    // ==================================================

    $("#loginForm")?.addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;

        // Collect login form values.
        const values = Object.fromEntries(new FormData(form));

        const target = $("#loginFeedback");

        feedback(target, "Signing you in…");

        try {

            // Send login details to backend.
            await api("/api/auth/login", {
                method: "POST",
                body: JSON.stringify(values)
            });

            // Login succeeded. Load the customer dashboard.
            await loadCurrentUser();

        } catch (error) {

            feedback(
                target,
                error.message.includes("Failed to fetch")
                    ? "Unable to connect to the account service. Please check that the backend is running."
                    : error.message
            );
        }
    });


    // ==================================================
    // 9. CUSTOMER REGISTRATION
    // ==================================================

    $("#registerForm")?.addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;

        // Collect registration form values.
        const values = Object.fromEntries(new FormData(form));

        const target = $("#registerFeedback");


        // Validate matching passwords.
        if (values.password !== values.confirmPassword) {

            feedback(target, "Your passwords do not match.");

            return;
        }


        // Validate minimum password length.
        if (values.password.length < 8) {

            feedback(target, "Use a password with at least 8 characters.");

            return;
        }


        // Remove confirmation password.
        delete values.confirmPassword;

        // Convert frontend field name to backend field name.
        values.full_name = values.name;

        delete values.name;


        feedback(target, "Creating your account…");

        try {

            // Send registration details to backend.
            await api("/api/auth/register", {
                method: "POST",
                body: JSON.stringify(values)
            });

            // Account created successfully.
            feedback(
                target,
                "Account created successfully. You can now sign in.",
                true
            );

            // Clear registration form.
            form.reset();

            // Switch to login panel.
            showPanel("login");

        } catch (error) {

            feedback(
                target,
                error.message.includes("Failed to fetch")
                    ? "Unable to connect to the account service. Please check that the backend is running."
                    : error.message
            );
        }
    });


    // ==================================================
    // 10. CUSTOMER LOGOUT
    // ==================================================

    $("#logoutButton")?.addEventListener("click", async () => {

        try {

            // Ask backend to clear the authentication cookie.
            await api("/api/auth/logout", {
                method: "POST",
                body: JSON.stringify({})
            });

        } catch (_) {

            // Even if the session has expired, return to login.
        }

        // Hide dashboard.
        dashboard.hidden = true;

        // Show authentication forms.
        authCard.hidden = false;

        // Display login panel.
        showPanel("login");
    });


    // ==================================================
    // 11. CHECK EXISTING LOGIN SESSION ON PAGE LOAD
    // ==================================================

    // If a customer is already logged in, load their dashboard.
    loadCurrentUser();

})();
