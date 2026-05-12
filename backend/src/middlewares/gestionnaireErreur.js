const { AppError } = require("../errors/AppError");

function extraireNumeroErreurSql(err) {
    if (typeof err?.number === "number") return err.number;
    if (typeof err?.originalError?.info?.number === "number")
        return err.originalError.info.number;
    if (typeof err?.originalError?.number === "number")
        return err.originalError.number;
    return null;
}

function mapperErreurSqlVersHttp(err) {
    const code = extraireNumeroErreurSql(err);

    if (code === 2627 || code === 2601) {
        return new AppError("Contrainte unique violee.", 409);
    }

    if (code === 547) {
        return new AppError("Contrainte de reference invalide (FK).", 400);
    }

    if (code === 50010 || code === 50020) {
        return new AppError(err.message, 400);
    }

    // Erreurs de connectivite SQL (pool casse, login KO, timeout, socket)
    if (
        ["ELOGIN", "ETIMEOUT", "ESOCKET", "ECONNCLOSED", "ENOTOPEN"].includes(
            err?.code,
        )
    ) {
        return new AppError("Connexion base de donnees indisponible.", 503);
    }

    return null;
}

function gererRouteIntrouvable(req, res) {
    res.status(404).json({ error: "Route introuvable" });
}

function gestionnaireErreur(err, req, res, next) {
    const erreurSqlMappee = mapperErreurSqlVersHttp(err);
    if (erreurSqlMappee) {
        return res.status(erreurSqlMappee.statusCode).json({
            error: erreurSqlMappee.message,
            code: erreurSqlMappee.code ?? null,
            details: erreurSqlMappee.details ?? null,
        });
    }

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: err.message,
            code: err.code ?? null,
            details: err.details ?? null,
        });
    }

    console.error(err);
    return res.status(500).json({ error: "Erreur interne serveur" });
}

module.exports = { gestionnaireErreur, gererRouteIntrouvable };
