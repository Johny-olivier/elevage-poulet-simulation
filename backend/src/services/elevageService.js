const repository = require("../repositories/elevageRepository");
const { construireSituation } = require("./situationService");

async function obtenirRaces() {
    return repository.listerRaces();
}

async function ajouterRace(donnees) {
    const race = await repository.creerRace(donnees);
    return { message: "Race creee", race };
}

async function modifierRace(raceId, donnees) {
    const nbModifies = await repository.modifierRace(raceId, donnees);
    return {
        message: nbModifies ? "Race modifiee" : "Race introuvable",
        nbModifies,
    };
}

async function supprimerRace(raceId) {
    const nbSupprimes = await repository.supprimerRace(raceId);
    return {
        message: nbSupprimes ? "Race supprimee" : "Race introuvable",
        nbSupprimes,
    };
}

async function obtenirSuiviCroissance() {
    return repository.listerSuiviCroissance();
}

async function ajouterSuiviCroissance(donnees) {
    await repository.creerSuiviCroissance(donnees);
    return { message: "Ligne de suivi enregistree" };
}

async function modifierSuiviCroissance(race, semaine, donnees) {
    const nbModifies = await repository.modifierSuiviCroissance(
        race,
        semaine,
        donnees,
    );
    return {
        message: nbModifies
            ? "Ligne de suivi modifiee"
            : "Ligne de suivi introuvable",
        nbModifies,
    };
}

async function supprimerSuiviCroissance(race, semaine) {
    const nbSupprimes = await repository.supprimerSuiviCroissance(
        race,
        semaine,
    );
    return {
        message: nbSupprimes
            ? "Ligne de suivi supprimee"
            : "Ligne de suivi introuvable",
        nbSupprimes,
    };
}

async function obtenirParametresEconomiques() {
    return repository.listerParametresEconomiques();
}

async function definirParametresEconomiques(donnees) {
    await repository.upserterParametresEconomiques(donnees);
    return {
        message: "Parametres economiques enregistres",
        race: donnees.race,
    };
}

async function supprimerParametresEconomiques(raceId) {
    const nbSupprimes = await repository.supprimerParametresEconomiques(raceId);
    return {
        message: nbSupprimes
            ? "Parametres supprimes"
            : "Parametres introuvables",
        nbSupprimes,
    };
}

async function obtenirLots(dateSelection) {
    return repository.listerLots(dateSelection);
}

async function ajouterLot(donnees) {
    const lotId = await repository.creerLot(donnees);
    return { message: "Lot cree", lot_id: lotId };
}

async function modifierLot(lotId, donnees) {
    const nbModifies = await repository.modifierLot(lotId, donnees);
    return {
        message: nbModifies ? "Lot modifie" : "Lot introuvable",
        nbModifies,
    };
}

async function supprimerLot(lotId) {
    const nbSupprimes = await repository.supprimerLot(lotId);
    return {
        message: nbSupprimes ? "Lot supprime" : "Lot introuvable",
        nbSupprimes,
    };
}

async function obtenirMortalites() {
    return repository.listerMortalites();
}

async function ajouterMortalite(donnees) {
    const mortaliteId = await repository.creerMortalite(donnees);
    return { message: "Mortalite enregistree", mortalite_id: mortaliteId };
}

async function modifierMortalite(mortaliteId, donnees) {
    const nbModifies = await repository.modifierMortalite(mortaliteId, donnees);
    return {
        message: nbModifies ? "Mortalite modifiee" : "Mortalite introuvable",
        nbModifies,
    };
}

async function supprimerMortalite(mortaliteId) {
    const nbSupprimes = await repository.supprimerMortalite(mortaliteId);
    return {
        message: nbSupprimes ? "Mortalite supprimee" : "Mortalite introuvable",
        nbSupprimes,
    };
}

async function obtenirOeufsRecenses() {
    return repository.listerOeufsRecenses();
}

async function ajouterOeufRecense(donnees) {
    await repository.creerOeufRecense(donnees);
    return {
        message: "Ponte enregistree",
        lot_id: donnees.lot_id,
        date_ponte: donnees.date_ponte,
    };
}

async function modifierOeufRecense(lotId, datePonte, donnees) {
    const nbModifies = await repository.modifierOeufRecense(
        lotId,
        datePonte,
        donnees,
    );
    return {
        message: nbModifies ? "Ponte modifiee" : "Ponte introuvable",
        nbModifies,
    };
}

async function supprimerOeufRecense(lotId, datePonte) {
    const nbSupprimes = await repository.supprimerOeufRecense(lotId, datePonte);
    return {
        message: nbSupprimes ? "Ponte supprimee" : "Ponte introuvable",
        nbSupprimes,
    };
}

async function obtenirIncubations() {
    return repository.listerIncubations();
}

async function obtenirSituation(dateSelection) {
    const donneesBrutes =
        await repository.recupererSituationDonneesBrutes(dateSelection);
    return construireSituation(donneesBrutes, dateSelection);
}

module.exports = {
    obtenirRaces,
    ajouterRace,
    modifierRace,
    supprimerRace,
    obtenirSuiviCroissance,
    ajouterSuiviCroissance,
    modifierSuiviCroissance,
    supprimerSuiviCroissance,
    obtenirParametresEconomiques,
    definirParametresEconomiques,
    supprimerParametresEconomiques,
    obtenirLots,
    ajouterLot,
    modifierLot,
    supprimerLot,
    obtenirMortalites,
    ajouterMortalite,
    modifierMortalite,
    supprimerMortalite,
    obtenirOeufsRecenses,
    ajouterOeufRecense,
    modifierOeufRecense,
    supprimerOeufRecense,
    obtenirIncubations,
    obtenirSituation,
};
