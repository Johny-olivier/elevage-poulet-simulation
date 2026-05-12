const { demarrerServeur } = require("./src/server");

demarrerServeur().catch((err) => {
    console.error("Echec demarrage backend (DB indisponible):", err.message);
    process.exit(1);
});
