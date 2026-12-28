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

    document.getElementById("profile-email").textContent = user.email;

    document.getElementById("profile-role").textContent =
        profile.role === "admin" ? "Administrateur" : "Membre";

    if (profile.role === "admin") {
        document.getElementById("admin-link").hidden = false;
    }

    document.getElementById("logout").addEventListener("click", async event => {
        event.preventDefault();
        await supabaseClient.auth.signOut();
        window.location.href = "connexion.html";
    });
})();