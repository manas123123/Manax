const themeRoot = document.documentElement;
const themeStorageKey = "manax-theme";

try {
    if (localStorage.getItem(themeStorageKey) === "dark") {
        themeRoot.dataset.theme = "dark";
    }
} catch {
    // The toggle still works when browser settings block storage.
}

document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector(".theme-toggle");
    const updateLabel = () => {
        toggle.textContent = themeRoot.dataset.theme === "dark" ? "Light mode" : "Dark mode";
    };

    updateLabel();
    toggle.hidden = false;

    toggle.addEventListener("click", () => {
        const theme = themeRoot.dataset.theme === "dark" ? "light" : "dark";
        themeRoot.dataset.theme = theme;
        updateLabel();

        try {
            localStorage.setItem(themeStorageKey, theme);
        } catch {
            // Keep the selected theme for this page even without storage.
        }
    });
});
