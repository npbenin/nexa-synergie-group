// CHARGEMENT DES PUBLICATIONS

async function loadPublications() {
    const container = document.getElementById("posts-container");

    if (!container) return;

    container.textContent = "Chargement des publications...";

    try {
        const { data: posts, error } = await supabaseClient
            .from("posts")
            .select("*")
            .eq("published", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        container.replaceChildren();

        if (!posts || posts.length === 0) {
            container.textContent = "Aucune publication pour le moment.";
            return;
        }

        posts.forEach(post => {
            const article = document.createElement("article");
            article.className = "post-card";

            if (post.image_url) {
                const image = document.createElement("img");
                image.src = post.image_url;
                image.alt = post.title || "Publication NEXA";
                image.loading = "lazy";
                article.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = post.title || "Sans titre";

            const content = document.createElement("p");
            content.textContent = post.content || "";

            article.append(title, content);
await addPostInteractions(article, post.id);
            container.appendChild(article);
        });

    } catch (error) {
        console.error(error);
        container.textContent =
            "Impossible de charger les publications.";
    }
}

loadPublications();