const express = require("express");
const cors = require("cors");
const { elevageRoutes } = require("./routes/elevageRoutes");
const {
    gestionnaireErreur,
    gererRouteIntrouvable,
} = require("./middlewares/gestionnaireErreur");
const { verifierConnexionBdd } = require("./infrastructure/sqlServer");

function creerApp() {
    const app = express();

    // Middleware Express classiques: CORS et parsing JSON.
    app.use(cors());
    app.use(express.json());

    app.get("/health", async (req, res) => {
        try {
            await verifierConnexionBdd();
            res.json({ status: "ok", db: "ok" });
        } catch (error) {
            res.status(503).json({ status: "degraded", db: "down" });
        }
    });

    app.use("/api", elevageRoutes);

    // Gestion propre des 404 puis gestionnaire d'erreurs global.
    app.use(gererRouteIntrouvable);
    app.use(gestionnaireErreur);

    return app;
}

module.exports = { creerApp };
