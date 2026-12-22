const { createClient } = supabase;
const supabaseUrl = "https://ytdkhxvrclhobqfkgiet.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0ZGtoeHZyY2xob2JxZmtnaWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNTQyNDUsImV4cCI6MjA5MzgzMDI0NX0.AxLFK7VzwsueyB_1LXoYipGXb914JeaoVuD2wFZF8NY";
const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
let user;

const addNew = document.getElementById("addNew");
const logInError = document.getElementById("logInError");
const logInDiv = document.getElementById("logInDiv");
const logInForm = document.querySelector(".logInForm");
const categories = document.getElementById("categories");
const logInCancel = document.getElementById("logInCancel");
const homeButton = document.getElementById("homeButton");

document.addEventListener("DOMContentLoaded", async () => {
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();

        // 1. Morphing Hamburger Menu
        const menuTrigger = document.getElementById("userMenuTrigger");
        const menuDropdown = document.getElementById("userMenuDropdown");

        if (menuTrigger && menuDropdown) {
            menuTrigger.addEventListener("click", (e) => {
                e.stopPropagation();
                const isOpen = menuDropdown.classList.toggle("open");
                menuTrigger.classList.toggle("is-active", isOpen);
                menuTrigger.setAttribute("aria-expanded", isOpen);
            });

            document.addEventListener("click", (e) => {
                if (!menuDropdown.contains(e.target) && !menuTrigger.contains(e.target)) {
                    menuDropdown.classList.remove("open");
                    menuTrigger.classList.remove("is-active");
                    menuTrigger.setAttribute("aria-expanded", "false");
                }
            });
        }

        // 2. Home Button
        if (homeButton) {
            homeButton.addEventListener("click", () => {
                window.location.href = "index.html";
            });
        }

        // 3. Light / Dark Mode Switch
        const savedTheme = localStorage.getItem("tpv-theme") || "light";
        document.documentElement.setAttribute("data-theme", savedTheme);
        const themeToggleBtn = document.getElementById("themeToggleBtn");
        const themeToggleLabel = document.getElementById("themeToggleLabel");
        const themeToggleIcon = document.getElementById("themeToggleIcon");

        function syncThemeLabel(theme) {
            if (!themeToggleLabel || !themeToggleIcon) return;
            themeToggleLabel.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
            themeToggleIcon.textContent = theme === "dark" ? "☀️" : "🌙";
        }
        syncThemeLabel(savedTheme);

        if (themeToggleBtn) {
            themeToggleBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
                document.documentElement.setAttribute("data-theme", next);
                localStorage.setItem("tpv-theme", next);
                syncThemeLabel(next);
            });
        }

        // 4. Sign In / Sign Out Button in Menu
        const authActionBtn = document.getElementById("authActionBtn");
        const authActionLabel = document.getElementById("authActionLabel");
        const authActionIcon = document.getElementById("authActionIcon");

        if (authActionBtn) {
            if (session && session.user) {
                authActionLabel.textContent = "Sign Out";
                authActionIcon.textContent = "↪";
                authActionBtn.classList.add("danger-item");
                authActionBtn.addEventListener("click", async () => {
                    await supabaseClient.auth.signOut();
                    window.location.reload();
                });
            } else {
                authActionLabel.textContent = "Sign In";
                authActionIcon.textContent = "🔑";
                authActionBtn.addEventListener("click", () => {
                    menuDropdown.classList.remove("open");
                    menuTrigger.classList.remove("is-active");
                    logInDiv.classList.remove("hidden");
                });
            }
        }

        // 5. Add New Quote Action
        addNew.addEventListener("click", async () => {
            if (menuDropdown) menuDropdown.classList.remove("open");
            if (menuTrigger) menuTrigger.classList.remove("is-active");

            const { data: { session: currentSession } } = await supabaseClient.auth.getSession();
            if (!currentSession || !currentSession.user) {
                logInDiv.classList.remove("hidden");
                return;
            }
            window.location.href = "add.html";
        });

        // 6. Login Modal Close & Backdrop Click
        logInCancel.addEventListener("click", () => {
            logInDiv.classList.add("hidden");
            logInError.classList.add("hidden");
        });

        logInDiv.addEventListener("click", (e) => {
            if (e.target === logInDiv) {
                logInDiv.classList.add("hidden");
                logInError.classList.add("hidden");
            }
        });

        // 7. Login Submit with Error Shake
        logInDiv.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.error("Login error: ", error.message);
                logInError.classList.remove("hidden");
                if (logInForm) {
                    logInForm.classList.remove("shake");
                    void logInForm.offsetWidth;
                    logInForm.classList.add("shake");
                }
            } else {
                logInError.classList.add("hidden");
                logInDiv.classList.add("hidden");
                window.location.href = "add.html";
            }
        });

        // 8. Category Card Navigation
        categories.addEventListener("click", (e) => {
            const card = e.target.closest(".category");
            if (!card) return;
            window.location.href = `view.html?id=${card.dataset.id}`;
        });

        const logInForm = document.querySelector(".logInForm");

        logInDiv.addEventListener("click", (e) => {
            if (e.target === logInDiv) {
                logInDiv.classList.add("hidden");
                logInError.classList.add("hidden");
            }
        });

        logInDiv.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.error("Login error: ", error.message);
                logInError.classList.remove("hidden");
                if (logInForm) {
                    logInForm.classList.remove("shake");
                    void logInForm.offsetWidth;
                    logInForm.classList.add("shake");
                }
            } else {
                logInError.classList.add("hidden");
                logInDiv.classList.add("hidden");
                if (logInDestination === "view.html") {
                    window.location.reload();
                } else {
                    window.location.href = logInDestination;
                }
            }
        });

    } catch (error) {
        console.error("Error initializing home page:", error);
    }
});