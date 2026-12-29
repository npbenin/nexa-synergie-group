
(async function () {
    const { data: { user }, error } =
        await supabaseClient.auth.getUser();

    if (error || !user) {
        window.location.href = "connexion.html";
        return;
    }

    const { data: profile, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("display_name, role")
            .eq("id", user.id)
            .single();

    if (profileError) {
        document.getElementById("profile-message").textContent =
            "Impossible de charger le profil.";
        return;
    }

    document.getElementById("profile-name").textContent =
        profile.display_name || "Utilisateur";

    document.getElementById("profile-email").textContent =
        user.email;

    document.getElementById("profile-role").textContent =
        profile.role === "admin" ? "Administrateur" : "Membre";

    // INITIALISATION DE L'AVATAR
    const initial = (profile.display_name || user.email || "N")
        .trim()
        .charAt(0)
        .toUpperCase();

    document.getElementById("profile-initial").textContent = initial;

    // DÉCONNEXION
    document.getElementById("logout").addEventListener(
        "click",
        async event => {
            event.preventDefault();

            const button = event.currentTarget;
            button.disabled = true;
            button.textContent = "Déconnexion...";

            const { error: logoutError } =
                await supabaseClient.auth.signOut();

            if (logoutError) {
                console.error(logoutError);
                button.disabled = false;
                button.textContent = "Déconnexion";

                document.getElementById("profile-message").textContent =
                    "Impossible de se déconnecter.";

                return;
            }

            window.location.href = "connexion.html";
        }
    );
})();
