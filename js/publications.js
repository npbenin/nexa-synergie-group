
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

        for (const post of posts) {
            const article = document.createElement("article");
            article.className = "post-card";

            // IMAGE
            if (post.image_url) {
                const image = document.createElement("img");
                image.src = post.image_url;
                image.alt = post.title || "Publication NEXA";
                image.loading = "lazy";
                article.appendChild(image);
            }

            // TITRE ET CONTENU
            const title = document.createElement("h3");
            title.textContent = post.title || "Sans titre";

            const content = document.createElement("p");
            content.textContent = post.content || "";

            article.append(title, content);

            // TÉLÉCHARGEMENT
            if (post.image_url) {
                const downloadLink = document.createElement("a");
                downloadLink.textContent = "Télécharger l'image";
                downloadLink.className = "post-action";

                const downloadUrl = new URL(post.image_url);
                downloadUrl.searchParams.set("download", "");

                downloadLink.href = downloadUrl.toString();
                downloadLink.setAttribute("download", "");
                downloadLink.target = "_blank";
                downloadLink.rel = "noopener";

                article.appendChild(downloadLink);
            }

            // PARTAGE
            const shareButton = document.createElement("button");
            shareButton.textContent = "Partager";
            shareButton.className = "post-action";

            shareButton.addEventListener("click", async () => {
                const shareData = {
                    title: post.title || "NEXA SYNERGIE GROUP",
                    text: post.content || "Découvrez cette publication.",
                    url: post.image_url || window.location.href
                };

                try {
                    if (navigator.share) {
                        await navigator.share(shareData);
                    } else {
                        await navigator.clipboard.writeText(shareData.url);
                        alert("Lien copié !");
                    }
                } catch (error) {
                    if (error.name !== "AbortError") {
                        alert("Impossible de partager.");
                    }
                }
            });

            article.appendChild(shareButton);

            // LIKES ET COMMENTAIRES
            await addPostInteractions(article, post.id);

            container.appendChild(article);
        }

    } catch (error) {
        console.error(error);
        container.textContent =
            "Impossible de charger les publications.";
    }
}

loadPublications();
