async function addPostInteractions(article, postId) {
    const area = document.createElement("div");
    area.className = "post-interactions";

    const likeButton = document.createElement("button");
    likeButton.type = "button";

    const commentTitle = document.createElement("h4");
    commentTitle.textContent = "Commentaires";

    const commentsList = document.createElement("div");
    commentsList.className = "comments-list";

    const commentForm = document.createElement("form");
    const commentInput = document.createElement("textarea");
    commentInput.placeholder = "Écrire un commentaire...";
    commentInput.required = true;

    const commentButton = document.createElement("button");
    commentButton.type = "submit";
    commentButton.textContent = "Commenter";

    commentForm.append(commentInput, commentButton);
    area.append(likeButton, commentTitle, commentsList, commentForm);
    article.appendChild(area);

    async function refreshLikes() {
        const { data, error } = await supabaseClient
            .from("likes")
            .select("user_id")
            .eq("post_id", postId);

        if (error) {
            likeButton.textContent = "J'aime";
            return;
        }

        const { data: { user } } =
            await supabaseClient.auth.getUser();

        const liked = user && data.some(
            item => item.user_id === user.id
        );

        likeButton.textContent =
            `${liked ? "Je n'aime plus" : "J'aime"} (${data.length})`;
    }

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
            return;
        }

        if (!data.length) {
            commentsList.textContent = "Aucun commentaire pour le moment.";
            return;
        }

        for (const comment of data) {
            const paragraph = document.createElement("p");
            paragraph.textContent = comment.content;
            commentsList.appendChild(paragraph);
        }
    }

    likeButton.addEventListener("click", async () => {
        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
            window.location.href = "connexion.html";
            return;
        }

        const { data: existing, error } = await supabaseClient
            .from("likes")
            .select("user_id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            alert("Impossible de modifier le J'aime.");
            return;
        }

        if (existing) {
            const { error: deleteError } = await supabaseClient
                .from("likes")
                .delete()
                .eq("post_id", postId)
                .eq("user_id", user.id);

            if (deleteError) {
                alert(deleteError.message);
                return;
            }
        } else {
            const { error: insertError } = await supabaseClient
                .from("likes")
                .insert({ post_id: postId, user_id: user.id });

            if (insertError) {
                alert(insertError.message);
                return;
            }
        }

        refreshLikes();
    });

    commentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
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
                user_id: user.id,
                content
            });

        commentButton.disabled = false;

        if (error) {
            alert("Erreur : " + error.message);
            return;
        }

        commentInput.value = "";
        refreshComments();
    });

    await refreshLikes();
    await refreshComments();
}