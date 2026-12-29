
(async function () {
    const nav = document.querySelector("#site-nav");
    const toggle = document.querySelector("#nav-toggle");

    if (!nav) return;

    // ÉTAT DU MENU MOBILE
    function closeMenu() {
        nav.classList.remove("open");

        if (toggle) {
            toggle.classList.remove("active");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Ouvrir le menu");
        }
    }

    function openMenu() {
        nav.classList.add("open");

        if (toggle) {
            toggle.classList.add("active");
            toggle.setAttribute("aria-expanded", "true");
            toggle.setAttribute("aria-label", "Fermer le menu");
        }
    }

    if (toggle) {
        toggle.addEventListener("click", () => {
            if (nav.classList.contains("open")) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }

    // RÉCUPÉRATION DE LA SESSION
    const {
        data: { session },
        error
    } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Erreur de session :", error);
    }

    // UTILISATEUR NON CONNECTÉ
    if (!session) {
        nav.innerHTML = `
            <a href="index.html" class="nav-link">Accueil</a>
            <a href="index.html#publications" class="nav-link">Publications</a>
            <a href="connexion.html" class="nav-link">Connexion</a>
            <a href="inscription.html" class="nav-link nav-register">
                Inscription
            </a>
        `;

    } else {

        // RÉCUPÉRATION DU RÔLE
        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role")
                .eq("id", session.user.id)
                .maybeSingle();

        if (profileError) {
            console.error("Erreur profil :", profileError);
        }

        nav.innerHTML = `
            <a href="index.html" class="nav-link">Accueil</a>

            <a href="index.html#publications" class="nav-link">
                Publications
            </a>

            <a href="profil.html" class="nav-link">
                Mon profil
            </a>

            ${
                profile?.role === "admin"
                    ? `
                        <a href="admin.html" class="nav-link">
                            Administration
                        </a>
                    `
                    : ""
            }

            <button
                id="nav-logout"
                class="nav-link nav-logout"
                type="button"
            >
                Déconnexion
            </button>
        `;

        // DÉCONNEXION
        const logoutButton = document.querySelector("#nav-logout");

        if (logoutButton) {
            logoutButton.addEventListener("click", async () => {
                logoutButton.disabled = true;
                logoutButton.textContent = "Déconnexion...";

                const { error: logoutError } =
                    await supabaseClient.auth.signOut();

                if (logoutError) {
                    console.error(logoutError);
                    logoutButton.disabled = false;
                    logoutButton.textContent = "Déconnexion";
                    alert("Impossible de se déconnecter.");
                    return;
                }

                window.location.href = "connexion.html";
            });
        }
    }

    // FERMER LE MENU APRÈS UN CLIC
    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    // FERMER AVEC LA TOUCHE ÉCHAP
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    // FERMER SI ON CLIQUE À L'EXTÉRIEUR
    document.addEventListener("click", event => {
        if (
            nav.classList.contains("open") &&
            !nav.contains(event.target) &&
            toggle &&
            !toggle.contains(event.target)
        ) {
            closeMenu();
        }
    });

})();
