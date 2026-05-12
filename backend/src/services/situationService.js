const { versDateSql } = require("../utils/parsers");

// inclure la perte lamokana dans le calcule de benefice lot fils
const INCLURE_PERTE_LAMOKANA = false;

function calculerNbJoursInclus(startSqlDate, endSqlDate) {
    const start = new Date(`${startSqlDate}T00:00:00Z`);
    const end = new Date(`${endSqlDate}T00:00:00Z`);
    const ms = end.getTime() - start.getTime();
    return Math.floor(ms / 86400000) + 1;
}

function decalerDateSql(dateSql, deltaDays) {
    const base = new Date(`${dateSql}T00:00:00Z`);
    base.setUTCDate(base.getUTCDate() + deltaDays);
    return base.toISOString().slice(0, 10);
}

function derniereNourritureConnuePourSemaine(raceSuivi, week) {
    for (let w = week; w >= 1; w -= 1) {
        const candidate = raceSuivi?.get(w)?.nourritureSemaine;
        if (candidate !== null && candidate !== undefined) {
            return candidate;
        }
    }
    return null;
}

function creerGetPoidsAkoho(suiviByRace) {

    // ITO ILAY FONCTION
    return function getPoidsAkoho(race, dateDebutSql, dateFinSql) {

        const raceSuivi = suiviByRace?.get(race);
        const initial = raceSuivi?.get(0)?.variationPoids ?? 0;
        const joursAlimentation = Math.max(
            0,
            calculerNbJoursInclus(dateDebutSql, dateFinSql),    
        );

        if (joursAlimentation <= 0) return initial;

        const fullWeeks = Math.floor(joursAlimentation / 7);
        const remainingDays = joursAlimentation - fullWeeks * 7;

        let total = initial;
        for (let week = 1; week <= fullWeeks; week += 1) {
            total += raceSuivi?.get(week)?.variationPoids ?? 0;
        }

        if (remainingDays > 0) {
            const nextWeek = fullWeeks + 1;
            total +=
                (raceSuivi?.get(nextWeek)?.variationPoids ?? 0) *
                (remainingDays / 7);
        }

        return total;
    };
}

function calculerNourritureJourAgeSemaines(raceSuivi, ageWeeks) {
    const week = Math.max(1, Math.ceil(ageWeeks));
    // Si une semaine precise manque, on reutilise la derniere valeur connue.
    const foodWeek =
        raceSuivi?.get(week)?.nourritureSemaine ??
        derniereNourritureConnuePourSemaine(raceSuivi, week);
    if (foodWeek === null || foodWeek === undefined) return 0;
    return foodWeek / 7;
}

function calculerSexesBase(totalPoulets, sexeCible, pourcentage) {
    const total = Math.max(0, Number(totalPoulets));
    const pct = Math.max(0, Number(pourcentage));
    const cible = sexeCible === "V" ? "V" : "L";
    let nbCible = Math.round((total * pct) / 100);
    nbCible = Math.min(Math.max(nbCible, 0), total);
    const nbLahy = cible === "L" ? nbCible : total - nbCible;
    const nbVavy = total - nbLahy;
    return { nbLahy, nbVavy };
}

function construireSuiviParRace(suiviRows) {
    const byRace = new Map();

    for (const row of suiviRows) {
        if (!byRace.has(row.race)) byRace.set(row.race, new Map());
        byRace.get(row.race).set(Number(row.semaine), {
            variationPoids: Number(row.variation_poids),
            nourritureSemaine:
                row.nourriture_semaine === null ||
                    row.nourriture_semaine === undefined
                    ? null
                    : Number(row.nourriture_semaine),
        });
    }

    return byRace;
}

function construireSituation(donneesBrutes, dateSelection) {
    const suiviByRace = construireSuiviParRace(donneesBrutes.suivi);
    const getPoidsAkoho = creerGetPoidsAkoho(suiviByRace);

    const paramByRace = new Map();
    for (const row of donneesBrutes.params) {
        paramByRace.set(row.race, {
            prixNourritureParGramme: Number(row.prix_nourriture_par_gramme),
            prixVenteFemelleParGramme: Number(
                row.prix_vente_femelle_par_gramme,
            ),
            prixVenteMaleParGramme: Number(row.prix_vente_male_par_gramme),
            prixOeuf: Number(row.prix_oeuf),
        });
    }

    const mortsByLotDate = new Map();
    const mortsByLotSexe = new Map();
    for (const row of donneesBrutes.mortalites) {
        const key = `${row.lot_id}|${versDateSql(row.date_mortalite)}`;
        const mortsTotal =
            row.nb_morts_lahy !== null && row.nb_morts_lahy !== undefined ||
                row.nb_morts_vavy !== null && row.nb_morts_vavy !== undefined
                ? Number(row.nb_morts_lahy ?? 0) +
                      Number(row.nb_morts_vavy ?? 0)
                : Number(row.nombre_morts);
        mortsByLotDate.set(key, (mortsByLotDate.get(key) ?? 0) + mortsTotal);

        const lotStats = mortsByLotSexe.get(row.lot_id) ?? {
            lahy: 0,
            vavy: 0,
            inconnu: 0,
        };
        if (
            row.nb_morts_lahy !== null && row.nb_morts_lahy !== undefined ||
                row.nb_morts_vavy !== null && row.nb_morts_vavy !== undefined
        ) {
            lotStats.lahy += Number(row.nb_morts_lahy ?? 0);
            lotStats.vavy += Number(row.nb_morts_vavy ?? 0);
        } else {
            const sexe = row.sexe ? String(row.sexe).toUpperCase() : "";
            if (sexe === "L") {
                lotStats.lahy += Number(row.nombre_morts);
            } else if (sexe === "V") {
                lotStats.vavy += Number(row.nombre_morts);
            } else {
                lotStats.inconnu += Number(row.nombre_morts);
            }
        }
        mortsByLotSexe.set(row.lot_id, lotStats);
    }

    const oeufsByLot = new Map();
    for (const row of donneesBrutes.oeufs) {
        const key = `${row.lot_id}|${versDateSql(row.date_ponte)}`;
        oeufsByLot.set(
            key,
            (oeufsByLot.get(key) ?? 0) + Number(row.nombre_oeufs),
        );
    }

    const incubesByLot = new Map();
    for (const row of donneesBrutes.incubations) {
        const key = `${row.lot_id}|${versDateSql(row.date_ponte)}`;
        incubesByLot.set(
            key,
            (incubesByLot.get(key) ?? 0) + Number(row.nombre_oeufs),
        );
    }

    const lamokanaByLotEnfant = new Map();
    for (const row of donneesBrutes.incubations) {
        const lotEnfantId = `ECLO-${row.incubation_id}`;
        lamokanaByLotEnfant.set(
            lotEnfantId,
            (lamokanaByLotEnfant.get(lotEnfantId) ?? 0) +
                Number(row.nb_lamokana ?? 0),
        );
    }

    const sexesParLotEnfant = new Map();
    for (const row of donneesBrutes.incubations) {
        const lotEnfantId = `ECLO-${row.incubation_id}`;
        sexesParLotEnfant.set(lotEnfantId, {
            nbLahy: Number(row.nb_lahy ?? 0),
            nbVavy: Number(row.nb_vavy ?? 0),
        });
    }

    const situations = [];

    for (const lot of donneesBrutes.lots) {
        const lotId = lot.lot_id;
        const race = lot.race;
        const raceSuivi = suiviByRace.get(race);
        const raceParam = paramByRace.get(race);

        const lotDateAjout = versDateSql(lot.date_ajout);
        const totalDays = calculerNbJoursInclus(lotDateAjout, dateSelection);
        const maxDays = Math.max(0, totalDays);

        let mortsCumules = 0;
        let nourritureTotaleGrammes = 0;

        for (let dayOffset = 0; dayOffset < maxDays; dayOffset += 1) {
            const currentDate = new Date(`${lotDateAjout}T00:00:00Z`);
            currentDate.setUTCDate(currentDate.getUTCDate() + dayOffset);
            const currentDateSql = currentDate.toISOString().slice(0, 10);

            const mortsJour =
                mortsByLotDate.get(`${lotId}|${currentDateSql}`) ?? 0;
            const vivantsJour = Math.max(
                0,
                Number(lot.nombre_initial_poulet) - mortsCumules,
            );

            // Option B: le jour d'entree compte comme 1 jour complet.
            const ageWeeks = Number(lot.age_semaine) + (dayOffset + 1) / 7;
            const foodPerChicken = calculerNourritureJourAgeSemaines(
                raceSuivi,
                ageWeeks,
            );
            nourritureTotaleGrammes += vivantsJour * foodPerChicken;

            mortsCumules += mortsJour;
        }

        const nombrePoulets = Math.max(
            0,
            Number(lot.nombre_initial_poulet) - mortsCumules,
        );

        const baseTotal = Math.max(0, Number(lot.nombre_initial_poulet));
        let baseLahy = 0;
        let baseVavy = 0;
        const sexesAuto = sexesParLotEnfant.get(lotId);
        if (sexesAuto) {
            baseLahy = Math.max(0, Number(sexesAuto.nbLahy));
            baseVavy = Math.max(0, Number(sexesAuto.nbVavy));
        } else if (!lot.lot_parent) {
            // Lots manuels: on suppose 100% femelles.
            baseLahy = 0;
            baseVavy = baseTotal;
        } else {
            const baseSexes = calculerSexesBase(
                baseTotal,
                lot.sexe_incubation ?? "L",
                lot.pourcentage_incubation ?? 50,
            );
            baseLahy = baseSexes.nbLahy;
            baseVavy = baseSexes.nbVavy;
        }

        const mortsSexe = mortsByLotSexe.get(lotId) ?? {
            lahy: 0,
            vavy: 0,
            inconnu: 0,
        };
        let mortsLahy = Math.max(0, Number(mortsSexe.lahy));
        let mortsVavy = Math.max(0, Number(mortsSexe.vavy));
        let mortsInconnus = Math.max(0, Number(mortsSexe.inconnu));

        let restLahy = Math.max(0, baseLahy - mortsLahy);
        let restVavy = Math.max(0, baseVavy - mortsVavy);
        const totalRest = restLahy + restVavy;
        let mortsInconnusLahy = 0;
        if (mortsInconnus > 0 && totalRest > 0) {
            mortsInconnusLahy = Math.round(
                (mortsInconnus * restLahy) / totalRest,
            );
        }
        let mortsInconnusVavy = mortsInconnus - mortsInconnusLahy;
        let nbLahy = Math.max(0, restLahy - mortsInconnusLahy);
        let nbVavy = Math.max(0, restVavy - mortsInconnusVavy);

        const totalSexe = nbLahy + nbVavy;
        const delta = nombrePoulets - totalSexe;
        if (delta !== 0) {
            if (delta > 0) {
                nbVavy += delta;
            } else {
                const reduce = Math.min(nbVavy, Math.abs(delta));
                nbVavy -= reduce;
                nbLahy = Math.max(0, nbLahy - (Math.abs(delta) - reduce));
            }
        }

        const mortsLahyFinal = Math.max(0, baseLahy - nbLahy);
        const mortsVavyFinal = Math.max(0, baseVavy - nbVavy);
        // Option B: au dernier jour inclus, on compte "maxDays" jours ecoules.
        // Si le lot arrive avec un age (>0), on recule la date de debut
        // pour representer le debut reel de l'alimentation.
        const dateDebutAlimentation = decalerDateSql(
            lotDateAjout,
            -Number(lot.age_semaine) * 7,
        );
        const poidsMoyenGramme = getPoidsAkoho(
            race,
            dateDebutAlimentation,
            dateSelection,
        );

        let oeufsNonIncubes = 0;
        for (const [key, totalOeufs] of oeufsByLot.entries()) {
            if (!key.startsWith(`${lotId}|`)) continue;
            const totalIncubes = incubesByLot.get(key) ?? 0;
            oeufsNonIncubes += Math.max(0, totalOeufs - totalIncubes);
        }

        const prixAchat = Number(lot.prix_achat);
        const coutNourriture =
            nourritureTotaleGrammes * (raceParam?.prixNourritureParGramme ?? 0);
        const valeurPoulets =
            nbVavy *
                poidsMoyenGramme *
                (raceParam?.prixVenteFemelleParGramme ?? 0) +
            nbLahy *
                poidsMoyenGramme *
                (raceParam?.prixVenteMaleParGramme ?? 0);
        const valeurOeufs = oeufsNonIncubes * (raceParam?.prixOeuf ?? 0);
        const perteLamokana =
            (lamokanaByLotEnfant.get(lotId) ?? 0) *
            (raceParam?.prixOeuf ?? 0);
        const beneficeEstime =
            valeurPoulets +
            valeurOeufs -
            prixAchat -
            coutNourriture -
            (INCLURE_PERTE_LAMOKANA ? perteLamokana : 0);

        situations.push({
            lot_id: lotId,
            race,
            lot_parent: lot.lot_parent,
            nombre_poulets: nombrePoulets,
            nombre_lahy: nbLahy,
            nombre_vavy: nbVavy,
            morts_lahy: mortsLahyFinal,
            morts_vavy: mortsVavyFinal,
            prix_achat: prixAchat,
            nourriture_totale_grammes: nourritureTotaleGrammes,
            cout_nourriture: coutNourriture,
            morts: mortsCumules,
            poids_moyen_grammes: poidsMoyenGramme,
            valeur_poulets: valeurPoulets,
            oeufs_non_incubes: oeufsNonIncubes,
            valeur_oeufs: valeurOeufs,
            benefice_estime: beneficeEstime,
        });
    }

    const totalBenefice = situations.reduce(
        (acc, row) => acc + row.benefice_estime,
        0,
    );

    return {
        date_selectionnee: dateSelection,
        lots: situations,
        resume: {
            total_lots: situations.length,
            benefice_total_estime: totalBenefice,
        },
    };
}

module.exports = { construireSituation };
