
(async function () {
    const nav = document.querySelector("#site-nav");
    if (!nav) return;

    const { data: { session }, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    if (!session) {
        nav.innerHTML = `
            <a href="index.html">Accueil</a>
            <a href="index.html#publications">Publications</a>
            <a href="connexion.html">Connexion</a>
            <a href="inscription.html">Inscription</a>
        `;
        return;
    }

    const { data: profile } = await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

    nav.innerHTML = `
        <a href="index.html">Accueil</a>
        <a href="index.html#publications">Publications</a>
        <a href="profil.html">Mon profil</a>
        ${profile?.role === "admin"
            ? '<a href="admin.html">Administration</a>'
            : ''}
        <button id="nav-logout" type="button">Déconnexion</button>
    `;

    document.getElementById("nav-logout")
        .addEventListener("click", async () => {
            const { error } = await supabaseClient.auth.signOut();

            if (!error) {
                window.location.href = "connexion.html";
            }
        });
})();
