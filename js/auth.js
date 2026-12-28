// INSCRIPTION DES UTILISATEURS

const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("signup-message");
        const button = signupForm.querySelector("button");

        message.textContent = "Création du compte en cours...";
        button.disabled = true;

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        display_name: name
                    }
                }
            });

            if (error) {
                throw error;
            }

            if (data.session) {
                message.textContent = "Compte créé avec succès !";
            } else {
                message.textContent =
                    "Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre inscription.";
            }

            signupForm.reset();

        } catch (error) {
            message.textContent = "Erreur : " + error.message;
        } finally {
            button.disabled = false;
        }
    });
}
// CONNEXION DES UTILISATEURS

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("login-message");
        const button = loginForm.querySelector("button");

        message.textContent = "Connexion en cours...";
        button.disabled = true;

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            message.textContent = "Connexion réussie !";

            window.location.href = "index.html";

        } catch (error) {
            message.textContent = "Erreur : " + error.message;
        } finally {
            button.disabled = false;
        }
    });
}