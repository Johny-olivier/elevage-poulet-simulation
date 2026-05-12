const { AppError } = require("../errors/AppError");
const {
    parserDateSql,
    parserEntierPositif,
    parserEntierNonNegatif,
    parserNombreNonNegatif,
} = require("../utils/parsers");

function exigerDateQuery(rawDate) {
    const dateSelection = parserDateSql(rawDate);
    if (!dateSelection) {
        throw new AppError(
            "Le parametre date est obligatoire (format YYYY-MM-DD).",
            400,
        );
    }
    return dateSelection;
}

function exigerIdRace(rawRace) {
    const race = typeof rawRace === "string" ? rawRace.trim() : "";
    if (!race) throw new AppError("Identifiant race invalide.", 400);
    return race;
}

function exigerIdLot(rawLotId) {
    const lotId = typeof rawLotId === "string" ? rawLotId.trim() : "";
    if (!lotId) throw new AppError("Identifiant lot invalide.", 400);
    return lotId;
}

function exigerDateParam(rawDate, label) {
    const date = parserDateSql(rawDate);
    if (!date)
        throw new AppError(`${label} invalide (format YYYY-MM-DD).`, 400);
    return date;
}

function exigerEntierPositifParam(rawValue, label) {
    const parsed = parserEntierPositif(rawValue);
    if (parsed === null) throw new AppError(`${label} invalide.`, 400);
    return parsed;
}

function exigerEntierNonNegatifParam(rawValue, label) {
    const parsed = parserEntierNonNegatif(rawValue);
    if (parsed === null) throw new AppError(`${label} invalide.`, 400);
    return parsed;
}

function validerQueryListeLots(rawDate) {
    if (!rawDate) return null;

    const dateSelection = parserDateSql(rawDate);
    if (!dateSelection) {
        throw new AppError(
            "Le parametre date doit etre au format YYYY-MM-DD.",
            400,
        );
    }

    return dateSelection;
}

function validerDonneesCreationLot(body) {
    const donnees = body || {};
    const lot_id =
        typeof donnees.lot_id === "string" ? donnees.lot_id.trim() : "";
    const date_ajout = parserDateSql(donnees.date_ajout);
    const nombre_initial_poulet = parserEntierNonNegatif(
        donnees.nombre_initial_poulet,
    );
    const race = typeof donnees.race === "string" ? donnees.race.trim() : "";
    const age_semaine = parserEntierNonNegatif(donnees.age_semaine ?? 0);
    const prix_achat = parserNombreNonNegatif(donnees.prix_achat ?? 0);
    const lot_parent =
        donnees.lot_parent == null ? null : String(donnees.lot_parent).trim();
    const notes = donnees.notes ? String(donnees.notes).trim() : null;

    if (
        !lot_id ||
        !date_ajout ||
        nombre_initial_poulet === null ||
        !race ||
        age_semaine === null ||
        prix_achat === null
    ) {
        throw new AppError(
            "Donnees invalides: lot_id, date_ajout(YYYY-MM-DD), nombre_initial_poulet>=0, race, age_semaine>=0, prix_achat>=0.",
            400,
        );
    }

    return {
        lot_id,
        date_ajout,
        nombre_initial_poulet,
        race,
        age_semaine,
        prix_achat,
        lot_parent,
        notes,
    };
}

function validerDonneesRace(body) {
    const donnees = body || {};
    const race = typeof donnees.race === "string" ? donnees.race.trim() : "";
    const libelle = donnees.libelle ? String(donnees.libelle).trim() : null;
    const description = donnees.description
        ? String(donnees.description).trim()
        : null;
    const duree_incubation_jours = parserEntierNonNegatif(
        donnees.duree_incubation_jours,
    );
    const capacite_pondaison = parserEntierNonNegatif(
        donnees.capacite_pondaison,
    );
    const pourcentage_lamokana = parserNombreNonNegatif(
        donnees.pourcentage_lamokana,
    );
    const pourcentage_incubation = parserNombreNonNegatif(
        donnees.pourcentage_incubation,
    );
    const sexe_mortalite =
        typeof donnees.sexe_mortalite === "string"
            ? donnees.sexe_mortalite.trim().toUpperCase()
            : "";
    const pourcentage_mortalite = parserNombreNonNegatif(
        donnees.pourcentage_mortalite,
    );
    const sexe_incubation =
        typeof donnees.sexe_incubation === "string"
            ? donnees.sexe_incubation.trim().toUpperCase()
            : "";

    if (
        !race ||
        duree_incubation_jours === null ||
        capacite_pondaison === null ||
        pourcentage_lamokana === null ||
        pourcentage_incubation === null ||
        pourcentage_mortalite === null ||
        !sexe_mortalite ||
        !sexe_incubation
    ) {
        throw new AppError(
            "Donnees invalides: race, duree_incubation_jours>=0, capacite_pondaison>=0, pourcentage_lamokana>=0, pourcentage_incubation>=0, sexe_mortalite(L/V), pourcentage_mortalite>=0, sexe_incubation(L/V).",
            400,
        );
    }

    if (!["L", "V"].includes(sexe_mortalite)) {
        throw new AppError(
            "Donnees invalides: sexe_mortalite doit etre 'L' (Lahy) ou 'V' (Vavy).",
            400,
        );
    }

    if (!["L", "V"].includes(sexe_incubation)) {
        throw new AppError(
            "Donnees invalides: sexe_incubation doit etre 'L' (Lahy) ou 'V' (Vavy).",
            400,
        );
    }

    if (
        pourcentage_lamokana > 100 ||
        pourcentage_incubation > 100 ||
        pourcentage_mortalite > 100
    ) {
        throw new AppError(
            "Donnees invalides: pourcentage_lamokana, pourcentage_incubation et pourcentage_mortalite doivent etre <= 100.",
            400,
        );
    }

    return {
        race,
        libelle,
        description,
        duree_incubation_jours,
        capacite_pondaison,
        pourcentage_lamokana,
        pourcentage_incubation,
        sexe_mortalite,
        pourcentage_mortalite,
        sexe_incubation,
    };
}

function validerDonneesSuiviCroissance(body) {
    const donnees = body || {};
    const race = typeof donnees.race === "string" ? donnees.race.trim() : "";
    const semaine = parserEntierNonNegatif(donnees.semaine);
    const variation_poids = parserNombreNonNegatif(donnees.variation_poids);
    const nourritureValue =
        donnees.nourriture_semaine === null ||
            donnees.nourriture_semaine === undefined ||
            donnees.nourriture_semaine === ""
            ? null
            : parserNombreNonNegatif(donnees.nourriture_semaine);

    if (!race || semaine === null || variation_poids === null) {
        throw new AppError(
            "Donnees invalides: race, semaine>=0, variation_poids>=0 requis.",
            400,
        );
    }

    if (semaine === 0 && nourritureValue !== null) {
        throw new AppError(
            "Pour semaine=0, nourriture_semaine doit etre null.",
            400,
        );
    }

    if (semaine > 0 && nourritureValue === null) {
        throw new AppError(
            "Pour semaine>0, nourriture_semaine est obligatoire.",
            400,
        );
    }

    return {
        race,
        semaine,
        variation_poids,
        nourriture_semaine: nourritureValue,
    };
}

function validerDonneesParametres(body) {
    const donnees = body || {};
    const race = typeof donnees.race === "string" ? donnees.race.trim() : "";
    const prix_nourriture_par_gramme = parserNombreNonNegatif(
        donnees.prix_nourriture_par_gramme,
    );
    const prix_vente_femelle_par_gramme = parserNombreNonNegatif(
        donnees.prix_vente_femelle_par_gramme,
    );
    const prix_vente_male_par_gramme = parserNombreNonNegatif(
        donnees.prix_vente_male_par_gramme,
    );
    const prix_oeuf = parserNombreNonNegatif(donnees.prix_oeuf);

    if (
        !race ||
        prix_nourriture_par_gramme === null ||
        prix_vente_femelle_par_gramme === null ||
        prix_vente_male_par_gramme === null ||
        prix_oeuf === null
    ) {
        throw new AppError(
            "Donnees invalides: race, prix_nourriture_par_gramme>=0, prix_vente_femelle_par_gramme>=0, prix_vente_male_par_gramme>=0, prix_oeuf>=0 requis.",
            400,
        );
    }

    return {
        race,
        prix_nourriture_par_gramme,
        prix_vente_femelle_par_gramme,
        prix_vente_male_par_gramme,
        prix_oeuf,
    };
}

function validerDonneesMortalite(body) {
    const donnees = body || {};
    const lot_id =
        typeof donnees.lot_id === "string" ? donnees.lot_id.trim() : "";
    const date_mortalite = parserDateSql(donnees.date_mortalite);
    const nombre_morts = parserEntierPositif(donnees.nombre_morts);
    const strategie_depassement_sexe =
        typeof donnees.strategie_depassement_sexe === "string"
            ? donnees.strategie_depassement_sexe.trim().toUpperCase()
            : null;
    const commentaire = donnees.commentaire
        ? String(donnees.commentaire).trim()
        : null;

    if (!lot_id || !date_mortalite || nombre_morts === null) {
        throw new AppError(
            "Donnees invalides: lot_id, date_mortalite(YYYY-MM-DD), nombre_morts>0.",
            400,
        );
    }

    if (
        strategie_depassement_sexe &&
        ![
            "REPARTIR_AUTRE_SEXE",
            "SEULEMENT_POSSIBLE",
        ].includes(strategie_depassement_sexe)
    ) {
        throw new AppError(
            "Strategie de mortalite invalide.",
            400,
        );
    }

    return {
        lot_id,
        date_mortalite,
        nombre_morts,
        strategie_depassement_sexe,
        commentaire,
    };
}

function validerDonneesOeuf(body) {
    const donnees = body || {};
    const lot_id =
        typeof donnees.lot_id === "string" ? donnees.lot_id.trim() : "";
    const date_ponte = parserDateSql(donnees.date_ponte);
    const nombre_oeufs = parserEntierNonNegatif(donnees.nombre_oeufs);
    const remarque = donnees.remarque ? String(donnees.remarque).trim() : null;

    if (!lot_id || !date_ponte || nombre_oeufs === null) {
        throw new AppError(
            "Donnees invalides: lot_id, date_ponte(YYYY-MM-DD), nombre_oeufs>=0.",
            400,
        );
    }

    return { lot_id, date_ponte, nombre_oeufs, remarque };
}

module.exports = {
    exigerDateQuery,
    exigerIdRace,
    exigerIdLot,
    exigerDateParam,
    exigerEntierPositifParam,
    exigerEntierNonNegatifParam,
    validerQueryListeLots,
    validerDonneesRace,
    validerDonneesSuiviCroissance,
    validerDonneesParametres,
    validerDonneesCreationLot,
    validerDonneesMortalite,
    validerDonneesOeuf,
};
