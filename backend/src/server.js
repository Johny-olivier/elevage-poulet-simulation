const { env } = require("./config/env");
const { creerApp } = require("./app");
const { verifierConnexionBdd } = require("./infrastructure/sqlServer");

async function demarrerServeur() {
    // Fail fast: l'API ne demarre pas tant que SQL Server n'est pas reellement joignable.
    await verifierConnexionBdd();
    const app = creerApp();

    // Equivalent a un "php -S" : on ecoute un port et on lance un callback quand le serveur est pret.
    app.listen(env.port, () => {
        console.log(
            `Backend elevage en cours sur http://localhost:${env.port}`,
        );
    });
}

module.exports = { demarrerServeur };
