
// INSCRIPTION ET CONNEXION

const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("signup-message");

        message.textContent = "Création du compte en cours...";

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: { display_name: name }
                }
            });

            if (error) throw error;

            if (data.session) {
                window.location.href = "profil.html";
            } else {
                message.textContent =
                    "Compte créé ! Vérifie ton adresse e-mail pour confirmer ton inscription.";
            }

        } catch (error) {
            message.textContent = "Erreur : " + error.message;
        }
    });
}


const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("login-message");

        message.textContent = "Connexion en cours...";

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            message.textContent = "Connexion réussie !";

            window.location.href = "profil.html";

        } catch (error) {
            message.textContent = "Erreur : " + error.message;
        }
    });
}
