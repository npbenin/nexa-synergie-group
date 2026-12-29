
document.addEventListener("DOMContentLoaded", () => {
    const themeToggle = document.getElementById("theme-toggle");
    const themeIcon = document.getElementById("theme-icon");

    // Récupérer le thème enregistré
    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem("nexa-theme") || "light";
    } catch (error) {
        console.warn("Impossible de récupérer le thème enregistré.");
    }

    // Appliquer le thème
    function applyTheme(theme) {
        const isDark = theme === "dark";

        document.body.classList.toggle("dark-mode", isDark);

        if (themeIcon) {
            themeIcon.textContent = isDark ? "☀" : "☾";
        }

        if (themeToggle) {
            themeToggle.setAttribute(
                "aria-label",
                isDark ? "Passer au thème clair" : "Passer au thème sombre"
            );

            themeToggle.setAttribute(
                "title",
                isDark ? "Passer au thème clair" : "Passer au thème sombre"
            );
        }
    }

    // Appliquer le thème sauvegardé
    applyTheme(savedTheme);

    // Changer de thème au clic
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const isDark = document.body.classList.contains("dark-mode");
            const newTheme = isDark ? "light" : "dark";

            applyTheme(newTheme);

            try {
                localStorage.setItem("nexa-theme", newTheme);
            } catch (error) {
                console.warn("Impossible d'enregistrer le thème.");
            }
        });
    }
});
