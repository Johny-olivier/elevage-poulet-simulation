const { sql, obtenirPool } = require("../infrastructure/sqlServer");
const { AppError } = require("../errors/AppError");

async function listerRaces() {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .query(
            "SELECT race, libelle, description, duree_incubation_jours, capacite_pondaison, pourcentage_lamokana, pourcentage_incubation, sexe_mortalite, pourcentage_mortalite, sexe_incubation FROM dbo.races ORDER BY race",
        );
    return result.recordset;
}

async function modifierRace(raceId, donnees) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("raceId", sql.NVarChar(10), raceId)
        .input("libelle", sql.NVarChar(100), donnees.libelle)
        .input("description", sql.NVarChar(255), donnees.description)
        .input("dureeIncubation", sql.Int, donnees.duree_incubation_jours)
        .input("capacitePondaison", sql.Int, donnees.capacite_pondaison)
        .input("pourcentageLamokana", sql.Decimal(5, 2), donnees.pourcentage_lamokana)
        .input(
            "pourcentageIncubation",
            sql.Decimal(5, 2),
            donnees.pourcentage_incubation,
        )
        .input("sexeMortalite", sql.Char(1), donnees.sexe_mortalite)
        .input("pourcentageMortalite", sql.Decimal(5, 2), donnees.pourcentage_mortalite)
        .input("sexeIncubation", sql.Char(1), donnees.sexe_incubation).query(`
      UPDATE dbo.races
      SET
        libelle = @libelle,
        description = @description,
        duree_incubation_jours = @dureeIncubation,
        capacite_pondaison = @capacitePondaison,
        pourcentage_lamokana = @pourcentageLamokana,
        pourcentage_incubation = @pourcentageIncubation,
        sexe_mortalite = @sexeMortalite,
        pourcentage_mortalite = @pourcentageMortalite,
        sexe_incubation = @sexeIncubation
      WHERE race = @raceId
    `);
    return result.rowsAffected[0];
}

async function supprimerRace(raceId) {
    const pool = await obtenirPool();
    const tx = new sql.Transaction(pool);
    await tx.begin();

    try {
        const deleteLotsRequest = new sql.Request(tx);
        deleteLotsRequest.input("raceId", sql.NVarChar(10), raceId);

        // CTE recursif: supprime les lots de la race ET tous leurs descendants (lot_parent).
        // On evite ainsi les "multiple cascade paths" de SQL Server sur une FK auto-referencee.
        await deleteLotsRequest.query(`
      ;WITH root_lots AS (
        SELECT lot_id
        FROM dbo.lots
        WHERE race = @raceId
      ),
      lot_tree AS (
        SELECT lot_id
        FROM root_lots
        UNION ALL
        SELECT l.lot_id
        FROM dbo.lots AS l
        INNER JOIN lot_tree AS t
          ON l.lot_parent = t.lot_id
      )
      DELETE l
      FROM dbo.lots AS l
      INNER JOIN lot_tree AS t
        ON t.lot_id = l.lot_id
      OPTION (MAXRECURSION 32767);
    `);

        const deleteRaceRequest = new sql.Request(tx);
        deleteRaceRequest.input("raceId", sql.NVarChar(10), raceId);

        const deleteRaceResult = await deleteRaceRequest.query(`
      DELETE FROM dbo.races
      WHERE race = @raceId
    `);

        await tx.commit();
        return deleteRaceResult.rowsAffected[0];
    } catch (error) {
        try {
            await tx.rollback();
        } catch (_) {
            // ignore rollback failure
        }
        throw error;
    }
}

async function creerRace(donnees) {
    const pool = await obtenirPool();
    await pool
        .request()
        .input("race", sql.NVarChar(10), donnees.race)
        .input("libelle", sql.NVarChar(100), donnees.libelle)
        .input("description", sql.NVarChar(255), donnees.description)
        .input("dureeIncubation", sql.Int, donnees.duree_incubation_jours)
        .input("capacitePondaison", sql.Int, donnees.capacite_pondaison)
        .input("pourcentageLamokana", sql.Decimal(5, 2), donnees.pourcentage_lamokana)
        .input(
            "pourcentageIncubation",
            sql.Decimal(5, 2),
            donnees.pourcentage_incubation,
        )
        .input("sexeMortalite", sql.Char(1), donnees.sexe_mortalite)
        .input("pourcentageMortalite", sql.Decimal(5, 2), donnees.pourcentage_mortalite)
        .input("sexeIncubation", sql.Char(1), donnees.sexe_incubation).query(`
      INSERT INTO dbo.races (
        race,
        libelle,
        description,
        duree_incubation_jours,
        capacite_pondaison,
        pourcentage_lamokana,
        pourcentage_incubation,
        sexe_mortalite,
        pourcentage_mortalite,
        sexe_incubation
      )
      VALUES (
        @race,
        @libelle,
        @description,
        @dureeIncubation,
        @capacitePondaison,
        @pourcentageLamokana,
        @pourcentageIncubation,
        @sexeMortalite,
        @pourcentageMortalite,
        @sexeIncubation
      )
    `);

    return donnees.race;
}

async function listerSuiviCroissance() {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .query(
            "SELECT race, semaine, variation_poids, nourriture_semaine FROM dbo.suivi_croissance_race ORDER BY race, semaine",
        );
    return result.recordset;
}

async function creerSuiviCroissance(donnees) {
    const pool = await obtenirPool();
    await pool
        .request()
        .input("race", sql.NVarChar(10), donnees.race)
        .input("semaine", sql.Int, donnees.semaine)
        .input("variationPoids", sql.Decimal(10, 2), donnees.variation_poids)
        .input(
            "nourritureSemaine",
            sql.Decimal(10, 2),
            donnees.nourriture_semaine,
        ).query(`
      INSERT INTO dbo.suivi_croissance_race (race, semaine, variation_poids, nourriture_semaine)
      VALUES (@race, @semaine, @variationPoids, @nourritureSemaine)
    `);
}

async function modifierSuiviCroissance(race, semaine, donnees) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("race", sql.NVarChar(10), race)
        .input("semaine", sql.Int, semaine)
        .input("variationPoids", sql.Decimal(10, 2), donnees.variation_poids)
        .input(
            "nourritureSemaine",
            sql.Decimal(10, 2),
            donnees.nourriture_semaine,
        ).query(`
      UPDATE dbo.suivi_croissance_race
      SET variation_poids = @variationPoids, nourriture_semaine = @nourritureSemaine
      WHERE race = @race AND semaine = @semaine
    `);
    return result.rowsAffected[0];
}

async function supprimerSuiviCroissance(race, semaine) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("race", sql.NVarChar(10), race)
        .input("semaine", sql.Int, semaine)
        .query(
            "DELETE FROM dbo.suivi_croissance_race WHERE race = @race AND semaine = @semaine",
        );
    return result.rowsAffected[0];
}

async function listerParametresEconomiques() {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .query(
            "SELECT race, prix_nourriture_par_gramme, prix_vente_femelle_par_gramme, prix_vente_male_par_gramme, prix_oeuf FROM dbo.parametres_economiques_race ORDER BY race",
        );
    return result.recordset;
}

async function upserterParametresEconomiques(donnees) {
    const pool = await obtenirPool();
    await pool
        .request()
        .input("race", sql.NVarChar(10), donnees.race)
        .input(
            "prixNourriture",
            sql.Decimal(18, 2),
            donnees.prix_nourriture_par_gramme,
        )
        .input(
            "prixVenteFemelle",
            sql.Decimal(18, 2),
            donnees.prix_vente_femelle_par_gramme,
        )
        .input(
            "prixVenteMale",
            sql.Decimal(18, 2),
            donnees.prix_vente_male_par_gramme,
        )
        .input("prixOeuf", sql.Decimal(18, 2), donnees.prix_oeuf).query(`
      -- MERGE = UPSERT: si la race existe on UPDATE, sinon on INSERT.
      MERGE dbo.parametres_economiques_race AS target
      USING (
        SELECT
          @race AS race,
          @prixNourriture AS prix_nourriture_par_gramme,
          @prixVenteFemelle AS prix_vente_femelle_par_gramme,
          @prixVenteMale AS prix_vente_male_par_gramme,
          @prixOeuf AS prix_oeuf
      ) AS source
      ON target.race = source.race
      WHEN MATCHED THEN
        UPDATE SET
          prix_nourriture_par_gramme = source.prix_nourriture_par_gramme,
          prix_vente_femelle_par_gramme = source.prix_vente_femelle_par_gramme,
          prix_vente_male_par_gramme = source.prix_vente_male_par_gramme,
          prix_oeuf = source.prix_oeuf
      WHEN NOT MATCHED THEN
        INSERT (race, prix_nourriture_par_gramme, prix_vente_femelle_par_gramme, prix_vente_male_par_gramme, prix_oeuf)
        VALUES (source.race, source.prix_nourriture_par_gramme, source.prix_vente_femelle_par_gramme, source.prix_vente_male_par_gramme, source.prix_oeuf);
    `);
}

async function supprimerParametresEconomiques(raceId) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("raceId", sql.NVarChar(10), raceId)
        .query(
            "DELETE FROM dbo.parametres_economiques_race WHERE race = @raceId",
        );
    return result.rowsAffected[0];
}

async function listerLots(dateSelection) {
    const pool = await obtenirPool();
    const request = pool.request();
    let query =
        "SELECT lot_id, date_ajout, nombre_initial_poulet, race, age_semaine, prix_achat, lot_parent, notes FROM dbo.lots";

    if (dateSelection) {
        request.input("dateSelection", sql.Date, dateSelection);
        query += " WHERE date_ajout <= @dateSelection";
    }

    query += " ORDER BY date_ajout, lot_id";
    const result = await request.query(query);
    return result.recordset;
}

async function creerLot(donnees) {
    const pool = await obtenirPool();
    await pool
        .request()
        .input("lotId", sql.NVarChar(30), donnees.lot_id)
        .input("dateAjout", sql.Date, donnees.date_ajout)
        .input("nombreInitial", sql.Int, donnees.nombre_initial_poulet)
        .input("race", sql.NVarChar(10), donnees.race)
        .input("ageSemaine", sql.Int, donnees.age_semaine)
        .input("prixAchat", sql.Decimal(18, 2), donnees.prix_achat)
        .input("lotParent", sql.NVarChar(30), donnees.lot_parent || null)
        .input("notes", sql.NVarChar(255), donnees.notes).query(`
      INSERT INTO dbo.lots (
        lot_id, date_ajout, nombre_initial_poulet, race, age_semaine, prix_achat, lot_parent, notes
      )
      VALUES (@lotId, @dateAjout, @nombreInitial, @race, @ageSemaine, @prixAchat, @lotParent, @notes)
    `);

    return donnees.lot_id;
}

function construireIdLotAutoEclosion(incubationId) {
    return `ECLO-${incubationId}`;
}

function construireNotesAutoEclosion(incubationId, datePonte) {
    return `Lot auto cree depuis incubation #${incubationId} (ponte ${datePonte}).`;
}

async function trouverRacePourLot(tx, lotId) {
    const request = new sql.Request(tx);
    request.input("lotId", sql.NVarChar(30), lotId);

    const result = await request.query(`
    SELECT TOP 1 race
    FROM dbo.lots
    WHERE lot_id = @lotId
  `);

    const race = result.recordset[0]?.race ?? null;
    if (!race) {
        throw new AppError(
            "Lot parent introuvable pour cette incubation.",
            400,
        );
    }

    return race;
}

async function upserterLotAutoEclosion(tx, incubationId, donnees) {
    const raceParent = await trouverRacePourLot(tx, donnees.lot_id);
    const autoLotId = construireIdLotAutoEclosion(incubationId);
    const notes = construireNotesAutoEclosion(incubationId, donnees.date_ponte);

    const request = new sql.Request(tx);
    request
        .input("autoLotId", sql.NVarChar(30), autoLotId)
        .input("dateAjout", sql.Date, donnees.date_incubation)
        .input("nombreInitial", sql.Int, donnees.nombre_poussins)
        .input("race", sql.NVarChar(10), raceParent)
        .input("lotParent", sql.NVarChar(30), donnees.lot_id)
        .input("notes", sql.NVarChar(255), notes);

    await request.query(`
    -- MERGE pour garantir un lot enfant stable (id = ECLO-<incubation_id>).
    MERGE dbo.lots AS target
    USING (SELECT @autoLotId AS lot_id) AS source
      ON target.lot_id = source.lot_id
    WHEN MATCHED THEN
      UPDATE SET
        date_ajout = @dateAjout,
        nombre_initial_poulet = @nombreInitial,
        race = @race,
        age_semaine = 0,
        prix_achat = 0,
        lot_parent = @lotParent,
        notes = @notes
    WHEN NOT MATCHED THEN
      INSERT (
        lot_id, date_ajout, nombre_initial_poulet, race, age_semaine, prix_achat, lot_parent, notes
      )
      VALUES (
        @autoLotId, @dateAjout, @nombreInitial, @race, 0, 0, @lotParent, @notes
      );
  `);

    return autoLotId;
}

async function modifierLot(lotId, donnees) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("lotId", sql.NVarChar(30), lotId)
        .input("dateAjout", sql.Date, donnees.date_ajout)
        .input("nombreInitial", sql.Int, donnees.nombre_initial_poulet)
        .input("race", sql.NVarChar(10), donnees.race)
        .input("ageSemaine", sql.Int, donnees.age_semaine)
        .input("prixAchat", sql.Decimal(18, 2), donnees.prix_achat)
        .input("lotParent", sql.NVarChar(30), donnees.lot_parent || null)
        .input("notes", sql.NVarChar(255), donnees.notes).query(`
      UPDATE dbo.lots
      SET
        date_ajout = @dateAjout,
        nombre_initial_poulet = @nombreInitial,
        race = @race,
        age_semaine = @ageSemaine,
        prix_achat = @prixAchat,
        lot_parent = @lotParent,
        notes = @notes
      WHERE lot_id = @lotId
    `);
    return result.rowsAffected[0];
}

async function supprimerLot(lotId) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("lotId", sql.NVarChar(30), lotId)
        .query(`
    -- CTE recursif: supprime le lot et tous ses descendants.
    ;WITH lot_tree AS (
      SELECT lot_id
      FROM dbo.lots
      WHERE lot_id = @lotId
      UNION ALL
      SELECT l.lot_id
      FROM dbo.lots AS l
      INNER JOIN lot_tree AS t
        ON l.lot_parent = t.lot_id
    )
    DELETE l
    FROM dbo.lots AS l
    INNER JOIN lot_tree AS t
      ON t.lot_id = l.lot_id
    OPTION (MAXRECURSION 32767);
  `);
    return result.rowsAffected[0];
}

async function listerMortalites() {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .query(
            "SELECT mortalite_id, lot_id, date_mortalite, nombre_morts, nb_morts_lahy, nb_morts_vavy, sexe, commentaire FROM dbo.mortalites_lot ORDER BY date_mortalite DESC, mortalite_id DESC",
        );
    return result.recordset;
}

async function creerMortalite(donnees) {
    const pool = await obtenirPool();
    await verifierDateOperationLot(
        pool,
        donnees.lot_id,
        donnees.date_mortalite,
        "Mortalite",
    );
    const info = await chargerInfosLotEtRace(pool, donnees.lot_id);
    const disponibles = await calculerSexesDisponibles(
        pool,
        donnees.lot_id,
        donnees.date_mortalite,
    );
    const detailsConflit = construireDetailsConflitMortalite(
        donnees.nombre_morts,
        info.sexe_mortalite,
        info.pourcentage_mortalite,
        disponibles.restLahy,
        disponibles.restVavy,
    );
    const repartition = choisirRepartitionMortalite(
        detailsConflit,
        donnees.strategie_depassement_sexe,
    );
    const result = await pool
        .request()
        .input("lotId", sql.NVarChar(30), donnees.lot_id)
        .input("dateMortalite", sql.Date, donnees.date_mortalite)
        .input("nombreMorts", sql.Int, repartition.total)
        .input("nbMortsLahy", sql.Int, repartition.nbMortsLahy)
        .input("nbMortsVavy", sql.Int, repartition.nbMortsVavy)
        .input("sexe", sql.Char(1), repartition.sexe)
        .input("commentaire", sql.NVarChar(255), donnees.commentaire).query(`
      INSERT INTO dbo.mortalites_lot (lot_id, date_mortalite, nombre_morts, nb_morts_lahy, nb_morts_vavy, sexe, commentaire)
      VALUES (@lotId, @dateMortalite, @nombreMorts, @nbMortsLahy, @nbMortsVavy, @sexe, @commentaire);

      SELECT CAST(SCOPE_IDENTITY() AS BIGINT) AS mortalite_id;
    `);

    return result.recordset[0].mortalite_id;
}

async function modifierMortalite(mortaliteId, donnees) {
    const pool = await obtenirPool();
    await verifierDateOperationLot(
        pool,
        donnees.lot_id,
        donnees.date_mortalite,
        "Mortalite",
    );
    const info = await chargerInfosLotEtRace(pool, donnees.lot_id);
    const disponibles = await calculerSexesDisponibles(
        pool,
        donnees.lot_id,
        donnees.date_mortalite,
        mortaliteId,
    );
    const detailsConflit = construireDetailsConflitMortalite(
        donnees.nombre_morts,
        info.sexe_mortalite,
        info.pourcentage_mortalite,
        disponibles.restLahy,
        disponibles.restVavy,
    );
    const repartition = choisirRepartitionMortalite(
        detailsConflit,
        donnees.strategie_depassement_sexe,
    );
    const result = await pool
        .request()
        .input("mortaliteId", sql.BigInt, mortaliteId)
        .input("lotId", sql.NVarChar(30), donnees.lot_id)
        .input("dateMortalite", sql.Date, donnees.date_mortalite)
        .input("nombreMorts", sql.Int, repartition.total)
        .input("nbMortsLahy", sql.Int, repartition.nbMortsLahy)
        .input("nbMortsVavy", sql.Int, repartition.nbMortsVavy)
        .input("sexe", sql.Char(1), repartition.sexe)
        .input("commentaire", sql.NVarChar(255), donnees.commentaire).query(`
      UPDATE dbo.mortalites_lot
      SET
        lot_id = @lotId,
        date_mortalite = @dateMortalite,
        nombre_morts = @nombreMorts,
        nb_morts_lahy = @nbMortsLahy,
        nb_morts_vavy = @nbMortsVavy,
        sexe = @sexe,
        commentaire = @commentaire
      WHERE mortalite_id = @mortaliteId
    `);
    return result.rowsAffected[0];
}

async function supprimerMortalite(mortaliteId) {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .input("mortaliteId", sql.BigInt, mortaliteId)
        .query(
            "DELETE FROM dbo.mortalites_lot WHERE mortalite_id = @mortaliteId",
        );
    return result.rowsAffected[0];
}

function ajouterJoursSql(dateSql, deltaDays) {
    const base = new Date(`${dateSql}T00:00:00Z`);
    base.setUTCDate(base.getUTCDate() + deltaDays);
    return base.toISOString().slice(0, 10);
}

function calculerStatsIncubation(
    nombreOeufs,
    pourcentageLamokana,
    sexeCible,
    pourcentageIncubation,
) {
    const total = Math.max(0, Number(nombreOeufs));
    const pctLamokana = Math.max(0, Number(pourcentageLamokana));
    const pctRaw = Number(pourcentageIncubation);
    const pct = Number.isFinite(pctRaw) ? Math.max(0, pctRaw) : 0;
    const cible = sexeCible === "V" ? "V" : "L";

    let nbLamokana = Math.round((total * pctLamokana) / 100);
    nbLamokana = Math.min(Math.max(nbLamokana, 0), total);

    const restant = total - nbLamokana;
    let nbCible = Math.round((restant * pct) / 100);
    nbCible = Math.min(Math.max(nbCible, 0), restant);
    const nbAutre = restant - nbCible;
    const nbLahy = cible === "L" ? nbCible : nbAutre;
    const nbVavy = restant - nbLahy;

    return {
        nbLamokana,
        nbLahy,
        nbVavy,
        nbPoussins: restant,
    };
}

function calculerSexesLotBase(nombrePoulets, sexeCible, pourcentage) {
    const total = Math.max(0, Number(nombrePoulets));
    const pct = Math.max(0, Number(pourcentage));
    const cible = sexeCible === "V" ? "V" : "L";
    let nbCible = Math.round((total * pct) / 100);
    nbCible = Math.min(Math.max(nbCible, 0), total);
    const nbAutre = total - nbCible;
    const nbLahy = cible === "L" ? nbCible : nbAutre;
    const nbVavy = total - nbLahy;
    return { nbLahy, nbVavy };
}

function libellerSexe(sexe) {
    return sexe === "V" ? "Vavy" : "Lahy";
}

function calculerRepartitionMortaliteTheorique(
    nombreMorts,
    sexeCible,
    pourcentage,
) {
    const totalRaw = Number(nombreMorts);
    const total = Number.isFinite(totalRaw) ? Math.max(0, totalRaw) : 0;
    const pctRaw = Number(pourcentage);
    const pct = Number.isFinite(pctRaw) ? Math.max(0, pctRaw) : 0;
    const sexe = sexeCible === "V" ? "V" : "L";
    let mortsCible = Math.round((total * pct) / 100);
    mortsCible = Math.min(Math.max(mortsCible, 0), total);

    if (sexe === "L") {
        return {
            nbMortsLahy: mortsCible,
            nbMortsVavy: total - mortsCible,
            total,
            sexe,
        };
    }

    return {
        nbMortsLahy: total - mortsCible,
        nbMortsVavy: mortsCible,
        total,
        sexe,
    };
}

function construireDetailsConflitMortalite(
    nombreMorts,
    sexeCible,
    pourcentage,
    restLahy,
    restVavy,
) {
    const repartitionVoulue = calculerRepartitionMortaliteTheorique(
        nombreMorts,
        sexeCible,
        pourcentage,
    );
    const disponiblesLahy = Math.max(0, Number(restLahy));
    const disponiblesVavy = Math.max(0, Number(restVavy));

    const optionPartielle = {
        nbMortsLahy: Math.min(repartitionVoulue.nbMortsLahy, disponiblesLahy),
        nbMortsVavy: Math.min(repartitionVoulue.nbMortsVavy, disponiblesVavy),
    };
    optionPartielle.total =
        optionPartielle.nbMortsLahy + optionPartielle.nbMortsVavy;

    const optionAvecAutreSexe = {
        nbMortsLahy: optionPartielle.nbMortsLahy,
        nbMortsVavy: optionPartielle.nbMortsVavy,
    };
    let restantARepartir =
        repartitionVoulue.total - optionAvecAutreSexe.nbMortsLahy - optionAvecAutreSexe.nbMortsVavy;

    const extraLahy = Math.max(0, disponiblesLahy - optionAvecAutreSexe.nbMortsLahy);
    const extraVavy = Math.max(0, disponiblesVavy - optionAvecAutreSexe.nbMortsVavy);

    if (restantARepartir > 0) {
        const ajoutLahy = Math.min(restantARepartir, extraLahy);
        optionAvecAutreSexe.nbMortsLahy += ajoutLahy;
        restantARepartir -= ajoutLahy;
    }

    if (restantARepartir > 0) {
        const ajoutVavy = Math.min(restantARepartir, extraVavy);
        optionAvecAutreSexe.nbMortsVavy += ajoutVavy;
        restantARepartir -= ajoutVavy;
    }

    optionAvecAutreSexe.total =
        optionAvecAutreSexe.nbMortsLahy + optionAvecAutreSexe.nbMortsVavy;

    const conflit =
        repartitionVoulue.nbMortsLahy > disponiblesLahy ||
        repartitionVoulue.nbMortsVavy > disponiblesVavy;

    const sexeManquant =
        repartitionVoulue.nbMortsLahy > disponiblesLahy
            ? "L"
            : repartitionVoulue.nbMortsVavy > disponiblesVavy
                ? "V"
                : null;
    const sexeComplementaire = sexeManquant === "L" ? "V" : "L";

    return {
        conflit,
        sexe_cible: repartitionVoulue.sexe,
        sexe_cible_libelle: libellerSexe(repartitionVoulue.sexe),
        demande_total: repartitionVoulue.total,
        wanted: {
            nb_morts_lahy: repartitionVoulue.nbMortsLahy,
            nb_morts_vavy: repartitionVoulue.nbMortsVavy,
            total: repartitionVoulue.total,
        },
        disponibles: {
            nb_lahy: disponiblesLahy,
            nb_vavy: disponiblesVavy,
            total: disponiblesLahy + disponiblesVavy,
        },
        manque: {
            nb_lahy: Math.max(0, repartitionVoulue.nbMortsLahy - disponiblesLahy),
            nb_vavy: Math.max(0, repartitionVoulue.nbMortsVavy - disponiblesVavy),
        },
        sexe_manquant: sexeManquant,
        sexe_manquant_libelle: sexeManquant ? libellerSexe(sexeManquant) : null,
        sexe_complementaire: sexeManquant ? sexeComplementaire : null,
        sexe_complementaire_libelle: sexeManquant
            ? libellerSexe(sexeComplementaire)
            : null,
        option_partielle: optionPartielle,
        option_avec_autre_sexe: optionAvecAutreSexe,
    };
}

function choisirRepartitionMortalite(detailsConflit, strategie) {
    function exigerTotalPositif(repartition) {
        if (repartition.total <= 0) {
            throw new AppError(
                "Aucune mortalite possible avec les effectifs restants.",
                400,
            );
        }
        return repartition;
    }

    if (!detailsConflit.conflit) {
        return exigerTotalPositif({
            nbMortsLahy: detailsConflit.wanted.nb_morts_lahy,
            nbMortsVavy: detailsConflit.wanted.nb_morts_vavy,
            total: detailsConflit.wanted.total,
            sexe: detailsConflit.sexe_cible,
        });
    }

    if (strategie === "SEULEMENT_POSSIBLE") {
        return exigerTotalPositif({
            nbMortsLahy: detailsConflit.option_partielle.nbMortsLahy,
            nbMortsVavy: detailsConflit.option_partielle.nbMortsVavy,
            total: detailsConflit.option_partielle.total,
            sexe: detailsConflit.sexe_cible,
        });
    }

    if (strategie === "REPARTIR_AUTRE_SEXE") {
        return exigerTotalPositif({
            nbMortsLahy: detailsConflit.option_avec_autre_sexe.nbMortsLahy,
            nbMortsVavy: detailsConflit.option_avec_autre_sexe.nbMortsVavy,
            total: detailsConflit.option_avec_autre_sexe.total,
            sexe: detailsConflit.sexe_cible,
        });
    }

    throw new AppError(
        `La repartition voulue depasse les effectifs restants sur ${detailsConflit.sexe_manquant_libelle}.`,
        409,
        "MORTALITE_ARBITRAGE_REQUIS",
        detailsConflit,
    );
}

function toDateSql(value) {
    if (!value) return null;
    if (typeof value === "string") return value;
    return new Date(value).toISOString().slice(0, 10);
}

async function verifierDateOperationLot(txOrPool, lotId, dateOperation, label) {
    const request = new sql.Request(txOrPool);
    request.input("lotId", sql.NVarChar(30), lotId);
    const result = await request.query(`
      SELECT date_ajout
      FROM dbo.lots
      WHERE lot_id = @lotId
    `);
    const lot = result.recordset[0];
    if (!lot) {
        throw new AppError("Lot introuvable.", 400);
    }

    const dateAjout = toDateSql(lot.date_ajout);
    const dateOp = toDateSql(dateOperation);
    if (dateAjout && dateOp && dateOp < dateAjout) {
        throw new AppError(
            `${label} invalide: la date est avant la date d'entree du lot (${dateAjout}).`,
            400,
        );
    }
}

async function chargerInfosLotEtRace(tx, lotId) {
    const request = new sql.Request(tx);
    request.input("lotId", sql.NVarChar(30), lotId);

    const result = await request.query(`
      SELECT
        l.lot_id,
        l.nombre_initial_poulet,
        l.race,
        l.lot_parent,
        r.duree_incubation_jours,
        r.capacite_pondaison,
        r.pourcentage_lamokana,
        r.pourcentage_incubation,
        r.sexe_mortalite,
        r.pourcentage_mortalite,
        r.sexe_incubation,
        inc.nb_lahy AS nb_lahy_incub,
        inc.nb_vavy AS nb_vavy_incub
      FROM dbo.lots AS l
      INNER JOIN dbo.races AS r
        ON r.race = l.race
      LEFT JOIN dbo.incubations AS inc
        ON CONCAT('ECLO-', CAST(inc.incubation_id AS NVARCHAR(20))) = l.lot_id
      WHERE l.lot_id = @lotId
    `);

    const info = result.recordset[0];
    if (!info) {
        throw new AppError("Lot introuvable.", 400);
    }

    return info;
}

async function calculerSexesDisponibles(txOrPool, lotId, dateRef, mortaliteIdIgnore = null) {
    const info = await chargerInfosLotEtRace(txOrPool, lotId);
    let baseLahy = 0;
    let baseVavy = 0;
    if (info.nb_vavy_incub !== null && info.nb_vavy_incub !== undefined) {
        baseLahy = Math.max(0, Number(info.nb_lahy_incub ?? 0));
        baseVavy = Math.max(0, Number(info.nb_vavy_incub ?? 0));
    } else if (!info.lot_parent) {
        // Lots manuels: 100% femelles.
        baseLahy = 0;
        baseVavy = Math.max(0, Number(info.nombre_initial_poulet));
    } else {
        const baseSexes = calculerSexesLotBase(
            info.nombre_initial_poulet,
            info.sexe_incubation,
            info.pourcentage_incubation,
        );
        baseLahy = Math.max(0, Number(baseSexes.nbLahy));
        baseVavy = Math.max(0, Number(baseSexes.nbVavy));
    }

    const request = new sql.Request(txOrPool);
    request.input("lotId", sql.NVarChar(30), lotId);
    request.input("dateRef", sql.Date, dateRef);
    let whereSql = "WHERE lot_id = @lotId AND date_mortalite <= @dateRef";
    if (mortaliteIdIgnore) {
        request.input("mortaliteIdIgnore", sql.BigInt, mortaliteIdIgnore);
        whereSql += " AND mortalite_id <> @mortaliteIdIgnore";
    }

    const mortsResult = await request.query(`
      SELECT
        ISNULL(SUM(
          CASE
            WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN ISNULL(nb_morts_lahy, 0)
            WHEN sexe = 'L' THEN nombre_morts
            ELSE 0
          END
        ), 0) AS morts_lahy,
        ISNULL(SUM(
          CASE
            WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN ISNULL(nb_morts_vavy, 0)
            WHEN sexe = 'V' THEN nombre_morts
            ELSE 0
          END
        ), 0) AS morts_vavy,
        ISNULL(SUM(
          CASE
            WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN 0
            WHEN sexe IS NULL OR sexe NOT IN ('L','V') THEN nombre_morts
            ELSE 0
          END
        ), 0) AS morts_inconnus
      FROM dbo.mortalites_lot
      ${whereSql}
    `);

    const row = mortsResult.recordset[0] || {};
    let mortsLahy = Number(row.morts_lahy ?? 0);
    let mortsVavy = Number(row.morts_vavy ?? 0);
    let mortsInconnus = Number(row.morts_inconnus ?? 0);

    let restLahy = Math.max(0, baseLahy - mortsLahy);
    let restVavy = Math.max(0, baseVavy - mortsVavy);
    const totalRest = restLahy + restVavy;
    let mortsInconnusLahy = 0;
    if (mortsInconnus > 0 && totalRest > 0) {
        mortsInconnusLahy = Math.round((mortsInconnus * restLahy) / totalRest);
    }
    const mortsInconnusVavy = mortsInconnus - mortsInconnusLahy;
    restLahy = Math.max(0, restLahy - mortsInconnusLahy);
    restVavy = Math.max(0, restVavy - mortsInconnusVavy);

    return {
        baseLahy,
        baseVavy,
        restLahy,
        restVavy,
        totalRest: restLahy + restVavy,
    };
}

async function verifierCapacitePonte(tx, lotId, datePonte, nombreOeufs) {
    const info = await chargerInfosLotEtRace(tx, lotId);
    let baseSexes;
    if (info.nb_vavy_incub !== null && info.nb_vavy_incub !== undefined) {
        baseSexes = {
            nbVavy: Number(info.nb_vavy_incub),
            nbLahy: Number(info.nb_lahy_incub ?? 0),
        };
    } else if (!info.lot_parent) {
        // Lots manuels: on suppose 100% femelles.
        baseSexes = {
            nbVavy: Number(info.nombre_initial_poulet),
            nbLahy: 0,
        };
    } else {
        baseSexes = calculerSexesLotBase(
            info.nombre_initial_poulet,
            info.sexe_incubation,
            info.pourcentage_incubation,
        );
    }
    let nbVavyDisponibles = Number(baseSexes.nbVavy);
    if (datePonte) {
        const mortsRequest = new sql.Request(tx);
        mortsRequest
            .input("lotId", sql.NVarChar(30), lotId)
            .input("datePonte", sql.Date, datePonte);

        const mortsResult = await mortsRequest.query(`
          SELECT
            ISNULL(SUM(
              CASE
                WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN ISNULL(nb_morts_lahy, 0)
                WHEN sexe = 'L' THEN nombre_morts
                ELSE 0
              END
            ), 0) AS morts_lahy,
            ISNULL(SUM(
              CASE
                WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN ISNULL(nb_morts_vavy, 0)
                WHEN sexe = 'V' THEN nombre_morts
                ELSE 0
              END
            ), 0) AS morts_vavy,
            ISNULL(SUM(
              CASE
                WHEN nb_morts_lahy IS NOT NULL OR nb_morts_vavy IS NOT NULL THEN 0
                WHEN sexe IS NULL OR sexe NOT IN ('L','V') THEN nombre_morts
                ELSE 0
              END
            ), 0) AS morts_inconnus
          FROM dbo.mortalites_lot
          WHERE lot_id = @lotId AND date_mortalite <= @datePonte
        `);

        const row = mortsResult.recordset[0] || {};
        let mortsLahy = Number(row.morts_lahy ?? 0);
        let mortsVavy = Number(row.morts_vavy ?? 0);
        let mortsInconnus = Number(row.morts_inconnus ?? 0);

        let restLahy = Math.max(0, Number(baseSexes.nbLahy) - mortsLahy);
        let restVavy = Math.max(0, Number(baseSexes.nbVavy) - mortsVavy);
        const totalRest = restLahy + restVavy;
        let mortsInconnusLahy = 0;
        if (mortsInconnus > 0 && totalRest > 0) {
            mortsInconnusLahy = Math.round(
                (mortsInconnus * restLahy) / totalRest,
            );
        }
        const mortsInconnusVavy = mortsInconnus - mortsInconnusLahy;
        restLahy = Math.max(0, restLahy - mortsInconnusLahy);
        restVavy = Math.max(0, restVavy - mortsInconnusVavy);
        nbVavyDisponibles = restVavy;
    }

    const capaciteMax =
        Number(nbVavyDisponibles) * Number(info.capacite_pondaison);

    const request = new sql.Request(tx);
    request.input("lotId", sql.NVarChar(30), lotId);

    let totalExistants = 0;
    if (datePonte) {
        request.input("datePonte", sql.Date, datePonte);
        const result = await request.query(`
          SELECT ISNULL(SUM(nombre_oeufs), 0) AS total
          FROM dbo.oeufs_recenses
          WHERE lot_id = @lotId AND date_ponte <> @datePonte
        `);
        totalExistants = Number(result.recordset[0]?.total ?? 0);
    } else {
        const result = await request.query(`
          SELECT ISNULL(SUM(nombre_oeufs), 0) AS total
          FROM dbo.oeufs_recenses
          WHERE lot_id = @lotId
        `);
        totalExistants = Number(result.recordset[0]?.total ?? 0);
    }

    const totalApres = totalExistants + Number(nombreOeufs);
    if (totalApres > capaciteMax) {
        throw new AppError(
            `Capacite de pondaison depassee: max ${capaciteMax} oeufs pour ce lot (femelles: ${nbVavyDisponibles}).`,
            400,
        );
    }

    return info;
}

async function upserterIncubationAuto(tx, donnees, infoLotRace) {
    const dateIncubation = ajouterJoursSql(
        donnees.date_ponte,
        Number(infoLotRace.duree_incubation_jours),
    );

    const stats = calculerStatsIncubation(
        donnees.nombre_oeufs,
        infoLotRace.pourcentage_lamokana,
        infoLotRace.sexe_incubation,
        infoLotRace.pourcentage_incubation,
    );

    const request = new sql.Request(tx);
    request
        .input("lotId", sql.NVarChar(30), donnees.lot_id)
        .input("datePonte", sql.Date, donnees.date_ponte)
        .input("nombreOeufs", sql.Int, donnees.nombre_oeufs)
        .input("dateIncubation", sql.Date, dateIncubation)
        .input("nbLamokana", sql.Int, stats.nbLamokana)
        .input("nbLahy", sql.Int, stats.nbLahy)
        .input("nbVavy", sql.Int, stats.nbVavy);

    await request.query(`
      MERGE dbo.incubations AS target
      USING (SELECT @lotId AS lot_id, @datePonte AS date_ponte) AS source
        ON target.lot_id = source.lot_id AND target.date_ponte = source.date_ponte
      WHEN MATCHED THEN
        UPDATE SET
          nombre_oeufs = @nombreOeufs,
          date_incubation = @dateIncubation,
          nb_lamokana = @nbLamokana,
          nb_lahy = @nbLahy,
          nb_vavy = @nbVavy
      WHEN NOT MATCHED THEN
        INSERT (lot_id, date_ponte, nombre_oeufs, date_incubation, nb_lamokana, nb_lahy, nb_vavy)
        VALUES (@lotId, @datePonte, @nombreOeufs, @dateIncubation, @nbLamokana, @nbLahy, @nbVavy);
    `);

    const idResult = await request.query(`
      SELECT incubation_id
      FROM dbo.incubations
      WHERE lot_id = @lotId AND date_ponte = @datePonte
    `);

    const incubationId = idResult.recordset[0]?.incubation_id;
    const lotEnfantId = await upserterLotAutoEclosion(tx, incubationId, {
        lot_id: donnees.lot_id,
        date_ponte: donnees.date_ponte,
        date_incubation: dateIncubation,
        nombre_poussins: stats.nbPoussins,
    });

    return {
        incubation_id: incubationId,
        lot_enfant_id: lotEnfantId,
        ...stats,
        date_incubation: dateIncubation,
    };
}

async function listerOeufsRecenses() {
    const pool = await obtenirPool();
    const result = await pool
        .request()
        .query(
            "SELECT lot_id, date_ponte, nombre_oeufs, remarque FROM dbo.oeufs_recenses ORDER BY date_ponte DESC, lot_id",
        );
    return result.recordset;
}

async function creerOeufRecense(donnees) {
    const pool = await obtenirPool();
    const tx = new sql.Transaction(pool);
    await tx.begin();

    try {
        await verifierDateOperationLot(
            tx,
            donnees.lot_id,
            donnees.date_ponte,
            "Ponte",
        );
        const info = await verifierCapacitePonte(
            tx,
            donnees.lot_id,
            donnees.date_ponte,
            donnees.nombre_oeufs,
        );

        const request = new sql.Request(tx);
        await request
            .input("lotId", sql.NVarChar(30), donnees.lot_id)
            .input("datePonte", sql.Date, donnees.date_ponte)
            .input("nombreOeufs", sql.Int, donnees.nombre_oeufs)
            .input("remarque", sql.NVarChar(255), donnees.remarque).query(`
          INSERT INTO dbo.oeufs_recenses (lot_id, date_ponte, nombre_oeufs, remarque)
          VALUES (@lotId, @datePonte, @nombreOeufs, @remarque)
        `);

        await upserterIncubationAuto(tx, donnees, info);

        await tx.commit();
    } catch (error) {
        try {
            await tx.rollback();
        } catch (_) {
            // ignore rollback failure
        }
        throw error;
    }
}

async function modifierOeufRecense(lotId, datePonte, donnees) {
    const pool = await obtenirPool();
    const tx = new sql.Transaction(pool);
    await tx.begin();

    try {
        await verifierDateOperationLot(
            tx,
            lotId,
            datePonte,
            "Ponte",
        );
        const info = await verifierCapacitePonte(
            tx,
            lotId,
            datePonte,
            donnees.nombre_oeufs,
        );

        const request = new sql.Request(tx);
        const result = await request
            .input("lotId", sql.NVarChar(30), lotId)
            .input("datePonte", sql.Date, datePonte)
            .input("nombreOeufs", sql.Int, donnees.nombre_oeufs)
            .input("remarque", sql.NVarChar(255), donnees.remarque).query(`
          UPDATE dbo.oeufs_recenses
          SET nombre_oeufs = @nombreOeufs, remarque = @remarque
          WHERE lot_id = @lotId AND date_ponte = @datePonte
        `);

        await upserterIncubationAuto(
            tx,
            { ...donnees, lot_id: lotId, date_ponte: datePonte },
            info,
        );

        await tx.commit();
        return result.rowsAffected[0];
    } catch (error) {
        try {
            await tx.rollback();
        } catch (_) {
            // ignore rollback failure
        }
        throw error;
    }
}

async function supprimerOeufRecense(lotId, datePonte) {
    const pool = await obtenirPool();
    const tx = new sql.Transaction(pool);
    await tx.begin();

    try {
        const request = new sql.Request(tx);
        request
            .input("lotId", sql.NVarChar(30), lotId)
            .input("datePonte", sql.Date, datePonte);

        const incResult = await request.query(`
          SELECT incubation_id
          FROM dbo.incubations
          WHERE lot_id = @lotId AND date_ponte = @datePonte
        `);

        const incubationId = incResult.recordset[0]?.incubation_id;
        if (incubationId) {
            const autoLotId = construireIdLotAutoEclosion(incubationId);
            const deleteLotRequest = new sql.Request(tx);
            deleteLotRequest.input("lotId", sql.NVarChar(30), autoLotId);
            await deleteLotRequest.query(`
              ;WITH lot_tree AS (
                SELECT lot_id
                FROM dbo.lots
                WHERE lot_id = @lotId
                UNION ALL
                SELECT l.lot_id
                FROM dbo.lots AS l
                INNER JOIN lot_tree AS t
                  ON l.lot_parent = t.lot_id
              )
              DELETE l
              FROM dbo.lots AS l
              INNER JOIN lot_tree AS t
                ON t.lot_id = l.lot_id
              OPTION (MAXRECURSION 32767);
            `);
        }

        const result = await request.query(`
          DELETE FROM dbo.oeufs_recenses
          WHERE lot_id = @lotId AND date_ponte = @datePonte
        `);

        await tx.commit();
        return result.rowsAffected[0];
    } catch (error) {
        try {
            await tx.rollback();
        } catch (_) {
            // ignore rollback failure
        }
        throw error;
    }
}

async function listerIncubations() {
    const pool = await obtenirPool();
    const result = await pool.request().query(
        `
      SELECT
        incubation_id,
        lot_id,
        date_ponte,
        nombre_oeufs,
        date_incubation,
        nb_lamokana,
        nb_lahy,
        nb_vavy,
        -- L'ID du lot enfant est derive de l'incubation (meme logique que dans le repository).
        CONCAT('ECLO-', CAST(incubation_id AS NVARCHAR(20))) AS lot_enfant_id
      FROM dbo.incubations
      ORDER BY date_incubation DESC, incubation_id DESC
      `,
    );
    return result.recordset;
}

async function recupererSituationDonneesBrutes(dateSelection) {
    const pool = await obtenirPool();

    const [
        lotsResult,
        paramsResult,
        mortalitesResult,
        oeufsResult,
        incubationsResult,
        suiviResult,
    ] = await Promise.all([
        pool.request().input("dateSelection", sql.Date, dateSelection).query(`
        SELECT
          l.lot_id,
          l.date_ajout,
          l.nombre_initial_poulet,
          l.race,
          l.age_semaine,
          l.prix_achat,
          l.lot_parent,
          r.pourcentage_incubation,
          r.sexe_incubation
        FROM dbo.lots AS l
        INNER JOIN dbo.races AS r
          ON r.race = l.race
        WHERE l.date_ajout <= @dateSelection
        ORDER BY l.lot_id
      `),
        pool.request().query(`
      SELECT race, prix_nourriture_par_gramme, prix_vente_femelle_par_gramme, prix_vente_male_par_gramme, prix_oeuf
      FROM dbo.parametres_economiques_race
    `),
        pool.request().input("dateSelection", sql.Date, dateSelection).query(`
        SELECT lot_id, date_mortalite, nombre_morts, nb_morts_lahy, nb_morts_vavy, sexe
        FROM dbo.mortalites_lot
        WHERE date_mortalite <= @dateSelection
      `),
        pool.request().input("dateSelection", sql.Date, dateSelection).query(`
        SELECT lot_id, date_ponte, nombre_oeufs
        FROM dbo.oeufs_recenses
        WHERE date_ponte <= @dateSelection
      `),
        pool.request().input("dateSelection", sql.Date, dateSelection).query(`
        SELECT
          incubation_id,
          lot_id,
          date_ponte,
          nombre_oeufs,
          date_incubation,
          nb_lamokana,
          nb_lahy,
          nb_vavy
        FROM dbo.incubations
        WHERE date_incubation <= @dateSelection
      `),
        pool
            .request()
            .query(
                "SELECT race, semaine, variation_poids, nourriture_semaine FROM dbo.suivi_croissance_race",
            ),
    ]);

    return {
        lots: lotsResult.recordset,
        params: paramsResult.recordset,
        mortalites: mortalitesResult.recordset,
        oeufs: oeufsResult.recordset,
        incubations: incubationsResult.recordset,
        suivi: suiviResult.recordset,
    };
}

module.exports = {
    listerRaces,
    creerRace,
    modifierRace,
    supprimerRace,
    listerSuiviCroissance,
    creerSuiviCroissance,
    modifierSuiviCroissance,
    supprimerSuiviCroissance,
    listerParametresEconomiques,
    upserterParametresEconomiques,
    supprimerParametresEconomiques,
    listerLots,
    creerLot,
    modifierLot,
    supprimerLot,
    listerMortalites,
    creerMortalite,
    modifierMortalite,
    supprimerMortalite,
    listerOeufsRecenses,
    creerOeufRecense,
    modifierOeufRecense,
    supprimerOeufRecense,
    listerIncubations,
    recupererSituationDonneesBrutes,
};
