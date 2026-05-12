const sql = require("mssql");
const { env } = require("../config/env");

const config = {
    user: env.db.user,
    password: env.db.password,
    server: env.db.server,
    database: env.db.name,
    port: env.db.port,
    connectionTimeout: 15000,
    requestTimeout: 15000,
    pool: {
        max: 10,
        min: 1,
        idleTimeoutMillis: 300000,
    },
    options: {
        encrypt: env.db.encrypt,
        trustServerCertificate: env.db.trustServerCertificate,
        enableArithAbort: true,
    },
};

const pool = new sql.ConnectionPool(config);
const poolPromise = pool
    .connect()
    .then((connection) => {
        console.log(
            `Connecte a SQL Server (${config.server}:${config.port}, db=${config.database}, user=${config.user})`,
        );
        return connection;
    })
    .catch((err) => {
        console.error("Connexion SQL impossible.");
        throw err;
    });

async function obtenirPool() {
    return poolPromise;
}

async function verifierConnexionBdd() {
    const connection = await obtenirPool();
    await connection.request().query("SELECT 1 AS ok");
    return true;
}

module.exports = { sql, obtenirPool, verifierConnexionBdd };
