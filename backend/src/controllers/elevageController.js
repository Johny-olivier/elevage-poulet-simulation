const service = require("../services/elevageService");
const {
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
} = require("../validators/elevageValidators");

async function obtenirRaces(req, res) {
    const resultat = await service.obtenirRaces();
    res.json(resultat);
}

async function creerRace(req, res) {
    const donnees = validerDonneesRace(req.body);
    const resultat = await service.ajouterRace(donnees);
    res.status(201).json(resultat);
}

async function modifierRace(req, res) {
    const raceId = exigerIdRace(req.params.race);
    const donnees = validerDonneesRace({ ...req.body, race: raceId });
    const resultat = await service.modifierRace(raceId, donnees);
    res.status(resultat.nbModifies ? 200 : 404).json(resultat);
}

async function supprimerRace(req, res) {
    const raceId = exigerIdRace(req.params.race);
    const resultat = await service.supprimerRace(raceId);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirSuiviCroissance(req, res) {
    const resultat = await service.obtenirSuiviCroissance();
    res.json(resultat);
}

async function creerSuiviCroissance(req, res) {
    const donnees = validerDonneesSuiviCroissance(req.body);
    const resultat = await service.ajouterSuiviCroissance(donnees);
    res.status(201).json(resultat);
}

async function modifierSuiviCroissance(req, res) {
    const race = exigerIdRace(req.params.race);
    const semaine = exigerEntierNonNegatifParam(req.params.semaine, "Semaine");
    const donnees = validerDonneesSuiviCroissance({
        ...req.body,
        race,
        semaine,
    });
    const resultat = await service.modifierSuiviCroissance(
        race,
        semaine,
        donnees,
    );
    res.status(resultat.nbModifies ? 200 : 404).json(resultat);
}

async function supprimerSuiviCroissance(req, res) {
    const race = exigerIdRace(req.params.race);
    const semaine = exigerEntierNonNegatifParam(req.params.semaine, "Semaine");
    const resultat = await service.supprimerSuiviCroissance(race, semaine);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirParametresEconomiques(req, res) {
    const resultat = await service.obtenirParametresEconomiques();
    res.json(resultat);
}

async function definirParametresEconomiques(req, res) {
    const donnees = validerDonneesParametres(req.body);
    const resultat = await service.definirParametresEconomiques(donnees);
    res.status(201).json(resultat);
}

async function supprimerParametresEconomiques(req, res) {
    const raceId = exigerIdRace(req.params.race);
    const resultat = await service.supprimerParametresEconomiques(raceId);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirLots(req, res) {
    const dateSelection = validerQueryListeLots(req.query.date);
    const resultat = await service.obtenirLots(dateSelection);
    res.json(resultat);
}

async function creerLot(req, res) {
    const donnees = validerDonneesCreationLot(req.body);
    const resultat = await service.ajouterLot(donnees);
    res.status(201).json(resultat);
}

async function modifierLot(req, res) {
    const lotId = exigerIdLot(req.params.lotId);
    const donnees = validerDonneesCreationLot({ ...req.body, lot_id: lotId });
    const resultat = await service.modifierLot(lotId, donnees);
    res.status(resultat.nbModifies ? 200 : 404).json(resultat);
}

async function supprimerLot(req, res) {
    const lotId = exigerIdLot(req.params.lotId);
    const resultat = await service.supprimerLot(lotId);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirMortalites(req, res) {
    const resultat = await service.obtenirMortalites();
    res.json(resultat);
}

async function creerMortalite(req, res) {
    const donnees = validerDonneesMortalite(req.body);
    const resultat = await service.ajouterMortalite(donnees);
    res.status(201).json(resultat);
}

async function modifierMortalite(req, res) {
    const mortaliteId = exigerEntierPositifParam(
        req.params.mortaliteId,
        "Mortalite",
    );
    const donnees = validerDonneesMortalite(req.body);
    const resultat = await service.modifierMortalite(mortaliteId, donnees);
    res.status(resultat.nbModifies ? 200 : 404).json(resultat);
}

async function supprimerMortalite(req, res) {
    const mortaliteId = exigerEntierPositifParam(
        req.params.mortaliteId,
        "Mortalite",
    );
    const resultat = await service.supprimerMortalite(mortaliteId);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirOeufs(req, res) {
    const resultat = await service.obtenirOeufsRecenses();
    res.json(resultat);
}

async function creerOeuf(req, res) {
    const donnees = validerDonneesOeuf(req.body);
    const resultat = await service.ajouterOeufRecense(donnees);
    res.status(201).json(resultat);
}

async function modifierOeuf(req, res) {
    const lotId = exigerIdLot(req.params.lotId);
    const datePonte = exigerDateParam(req.params.datePonte, "Date ponte");
    const donnees = validerDonneesOeuf({
        ...req.body,
        lot_id: lotId,
        date_ponte: datePonte,
    });
    const resultat = await service.modifierOeufRecense(
        lotId,
        datePonte,
        donnees,
    );
    res.status(resultat.nbModifies ? 200 : 404).json(resultat);
}

async function supprimerOeuf(req, res) {
    const lotId = exigerIdLot(req.params.lotId);
    const datePonte = exigerDateParam(req.params.datePonte, "Date ponte");
    const resultat = await service.supprimerOeufRecense(lotId, datePonte);
    res.status(resultat.nbSupprimes ? 200 : 404).json(resultat);
}

async function obtenirIncubations(req, res) {
    const resultat = await service.obtenirIncubations();
    res.json(resultat);
}

async function obtenirSituation(req, res) {
    const dateSelection = exigerDateQuery(req.query.date);
    const resultat = await service.obtenirSituation(dateSelection);
    res.json(resultat);
}

module.exports = {
    obtenirRaces,
    creerRace,
    modifierRace,
    supprimerRace,
    obtenirSuiviCroissance,
    creerSuiviCroissance,
    modifierSuiviCroissance,
    supprimerSuiviCroissance,
    obtenirParametresEconomiques,
    definirParametresEconomiques,
    supprimerParametresEconomiques,
    obtenirLots,
    creerLot,
    modifierLot,
    supprimerLot,
    obtenirMortalites,
    creerMortalite,
    modifierMortalite,
    supprimerMortalite,
    obtenirOeufs,
    creerOeuf,
    modifierOeuf,
    supprimerOeuf,
    obtenirIncubations,
    obtenirSituation,
};
