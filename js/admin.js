(async function () {
    const form = document.getElementById("post-form");
    const message = document.getElementById("admin-message");

    async function checkAdmin() {
        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        if (error || !user) {
            window.location.href = "connexion.html";
            return false;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .single();

        if (profileError || !profile || profile.role !== "admin") {
            document.querySelector(".admin-section").textContent =
                "Accès réservé aux administrateurs.";
            return false;
        }

        return true;
    }

    const isAdmin = await checkAdmin();

    if (isAdmin && form) {
        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const title = document.getElementById("title").value.trim();
            const content = document.getElementById("content").value.trim();
            const file = document.getElementById("image").files[0];
            const published = document.getElementById("published").checked;
            const button = form.querySelector("button");

            if (!file || !file.type.startsWith("image/")) {
                message.textContent = "Sélectionne une image valide.";
                return;
            }

            button.disabled = true;
            message.textContent = "Publication en cours...";

            try {
                const extension = file.name.split(".").pop().toLowerCase();
                const fileName = `${crypto.randomUUID()}.${extension}`;

                const { error: uploadError } = await supabaseClient
                    .storage.from("publications")
                    .upload(fileName, file);

                if (uploadError) throw uploadError;

                const { data: imageData } = supabaseClient
                    .storage.from("publications")
                    .getPublicUrl(fileName);

                const { error: postError } = await supabaseClient
                    .from("posts")
                    .insert({
                        title,
                        content,
                        image_url: imageData.publicUrl,
                        published
                    });

                if (postError) {
                    await supabaseClient.storage
                        .from("publications")
                        .remove([fileName]);
                    throw postError;
                }

                message.textContent = "Publication enregistrée avec succès !";
                form.reset();

            } catch (error) {
                message.textContent = "Erreur : " + error.message;
            } finally {
                button.disabled = false;
            }
        });
    }

    const logout = document.getElementById("logout");

    if (logout) {
        logout.addEventListener("click", async (event) => {
            event.preventDefault();
            await supabaseClient.auth.signOut();
            window.location.href = "connexion.html";
        });
    }
})();