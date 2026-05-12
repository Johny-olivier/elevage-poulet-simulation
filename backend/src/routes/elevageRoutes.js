const express = require("express");
const controller = require("../controllers/elevageController");
const { gererAsync } = require("../utils/gererAsync");

const router = express.Router();

// router race
router.get("/races", gererAsync(controller.obtenirRaces));
router.post("/races", gererAsync(controller.creerRace));
router.put("/races/:race", gererAsync(controller.modifierRace));
router.delete("/races/:race", gererAsync(controller.supprimerRace));

// router suivi croissance
router.get("/suivi-croissance", gererAsync(controller.obtenirSuiviCroissance));
router.post("/suivi-croissance", gererAsync(controller.creerSuiviCroissance));
router.put("/suivi-croissance/:race/:semaine", gererAsync(controller.modifierSuiviCroissance));
router.delete("/suivi-croissance/:race/:semaine", gererAsync(controller.supprimerSuiviCroissance));

// router parametre economique
router.get("/parametres-economiques", gererAsync(controller.obtenirParametresEconomiques));
router.post("/parametres-economiques", gererAsync(controller.definirParametresEconomiques));
router.delete("/parametres-economiques/:race", gererAsync(controller.supprimerParametresEconomiques));

// router lots
router.get("/lots", gererAsync(controller.obtenirLots));
router.post("/lots", gererAsync(controller.creerLot));
router.put("/lots/:lotId", gererAsync(controller.modifierLot));
router.delete("/lots/:lotId", gererAsync(controller.supprimerLot));

// router mortalité
router.get("/mortalites", gererAsync(controller.obtenirMortalites));
router.post("/mortalites", gererAsync(controller.creerMortalite));
router.put("/mortalites/:mortaliteId", gererAsync(controller.modifierMortalite));
router.delete("/mortalites/:mortaliteId", gererAsync(controller.supprimerMortalite));

// router oeufs
router.get("/oeufs", gererAsync(controller.obtenirOeufs));
router.post("/oeufs", gererAsync(controller.creerOeuf));
router.put("/oeufs/:lotId/:datePonte", gererAsync(controller.modifierOeuf));
router.delete("/oeufs/:lotId/:datePonte", gererAsync(controller.supprimerOeuf));

// router incubations (lecture seule, auto-calculees depuis les pontes)
router.get("/incubations", gererAsync(controller.obtenirIncubations));

// router situation
router.get("/situation", gererAsync(controller.obtenirSituation));

module.exports = { elevageRoutes: router };
