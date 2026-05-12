const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const env = {
    port: Number(process.env.PORT || 3000),
    db: {
        user: process.env.DB_USER || "sa",
        password: process.env.DB_PASSWORD || "MonMotDePasse123!",
        // localhost peut alterner entre IPv4/IPv6 selon l'OS et provoquer des comportements instables.
        server: process.env.DB_SERVER || "127.0.0.1",
        name: process.env.DB_NAME || "elevage_poulet",
        port: Number(process.env.DB_PORT || 1433),
        encrypt: process.env.DB_ENCRYPT === "true",
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERT !== "false",
    },
};

module.exports = { env };
