
async function addPostInteractions(article, postId) {
    const area = document.createElement("div");
    area.className = "post-interactions";

    // BOUTON J'AIME AVEC COEUR
    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = "like-button";
    likeButton.setAttribute("aria-label", "Aimer cette publication");
    likeButton.innerHTML = `
        <span class="like-heart" aria-hidden="true">♡</span>
        <span class="like-count">0</span>
    `;

    const heart = likeButton.querySelector(".like-heart");
    const likeCount = likeButton.querySelector(".like-count");

    // COMMENTAIRES
    const commentTitle = document.createElement("h4");
    commentTitle.className = "comments-title";
    commentTitle.textContent = "Commentaires";

    const commentsList = document.createElement("div");
    commentsList.className = "comments-list";

    const commentForm = document.createElement("form");
    commentForm.className = "comment-form";

    const commentInput = document.createElement("textarea");
    commentInput.placeholder = "Écrire un commentaire...";
    commentInput.required = true;
    commentInput.rows = 2;

    const commentButton = document.createElement("button");
    commentButton.type = "submit";
    commentButton.className = "comment-button";
    commentButton.textContent = "Commenter";

    commentForm.append(commentInput, commentButton);

    area.append(
        likeButton,
        commentTitle,
        commentsList,
        commentForm
    );

    article.appendChild(area);

    let currentUser = null;

    const { data: { user } } = await supabaseClient.auth.getUser();
    currentUser = user;

    // ACTUALISER LES LIKES
    async function refreshLikes() {
        const { data, error } = await supabaseClient
            .from("likes")
            .select("user_id")
            .eq("post_id", postId);

        if (error) {
            console.error("Erreur chargement likes :", error);
            return;
        }

        const liked = currentUser && data.some(
            item => item.user_id === currentUser.id
        );

        heart.textContent = liked ? "♥" : "♡";
        likeCount.textContent = data.length;

        likeButton.classList.toggle("liked", !!liked);
        likeButton.setAttribute(
            "aria-label",
            liked ? "Retirer mon J'aime" : "Aimer cette publication"
        );
    }

    // ACTUALISER LES COMMENTAIRES
    async function refreshComments() {
        const { data, error } = await supabaseClient
            .from("comments")
            .select("content, created_at, user_id")
            .eq("post_id", postId)
            .order("created_at", { ascending: true });

        commentsList.replaceChildren();

        if (error) {
            commentsList.textContent =
                "Impossible de charger les commentaires.";
            console.error(error);
            return;
        }

        if (!data.length) {
            commentsList.textContent =
                "Aucun commentaire pour le moment.";
            return;
        }

        for (const comment of data) {
            const paragraph = document.createElement("p");
            paragraph.className = "comment-item";
            paragraph.textContent = comment.content;
            commentsList.appendChild(paragraph);
        }
    }

    // CLIQUER SUR LE COEUR
    likeButton.addEventListener("click", async () => {
        if (!currentUser) {
            window.location.href = "connexion.html";
            return;
        }

        likeButton.disabled = true;

        const { data: existing, error } = await supabaseClient
            .from("likes")
            .select("user_id")
            .eq("post_id", postId)
            .eq("user_id", currentUser.id)
            .maybeSingle();

        if (error) {
            console.error(error);
            alert("Impossible de modifier le J'aime.");
            likeButton.disabled = false;
            return;
        }

        if (existing) {
            const { error: deleteError } = await supabaseClient
                .from("likes")
                .delete()
                .eq("post_id", postId)
                .eq("user_id", currentUser.id);

            if (deleteError) {
                alert("Impossible de retirer le J'aime.");
                console.error(deleteError);
            }
        } else {
            const { error: insertError } = await supabaseClient
                .from("likes")
                .insert({
                    post_id: postId,
                    user_id: currentUser.id
                });

            if (insertError) {
                alert("Impossible d'ajouter le J'aime.");
                console.error(insertError);
            }
        }

        await refreshLikes();
        likeButton.disabled = false;
    });

    // ENVOYER UN COMMENTAIRE
    commentForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentUser) {
            window.location.href = "connexion.html";
            return;
        }

        const content = commentInput.value.trim();
        if (!content) return;

        commentButton.disabled = true;

        const { error } = await supabaseClient
            .from("comments")
            .insert({
                post_id: postId,
                user_id: currentUser.id,
                content
            });

        commentButton.disabled = false;

        if (error) {
            alert("Erreur lors de l'envoi du commentaire.");
            console.error(error);
            return;
        }

        commentInput.value = "";
        await refreshComments();
    });

    await refreshLikes();
    await refreshComments();
}
