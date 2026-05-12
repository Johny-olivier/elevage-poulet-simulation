export interface Race {
    race: string;
    libelle: string | null;
    description: string | null;
    duree_incubation_jours: number;
    capacite_pondaison: number;
    pourcentage_lamokana: number;
    pourcentage_incubation: number;
    sexe_mortalite: string;
    pourcentage_mortalite: number;
    sexe_incubation: string;
}

export interface DonneesRace {
    race: string;
    libelle?: string | null;
    description?: string | null;
    duree_incubation_jours: number;
    capacite_pondaison: number;
    pourcentage_lamokana: number;
    pourcentage_incubation: number;
    sexe_mortalite: string;
    pourcentage_mortalite: number;
    sexe_incubation: string;
}

export interface SuiviCroissance {
    race: string;
    semaine: number;
    variation_poids: number;
    nourriture_semaine: number | null;
}

export interface DonneesSuiviCroissance {
    race: string;
    semaine: number;
    variation_poids: number;
    nourriture_semaine: number | null;
}

export interface ParametreEconomique {
    race: string;
    prix_nourriture_par_gramme: number;
    prix_vente_femelle_par_gramme: number;
    prix_vente_male_par_gramme: number;
    prix_oeuf: number;
}

export interface DonneesParametresEconomiques {
    race: string;
    prix_nourriture_par_gramme: number;
    prix_vente_femelle_par_gramme: number;
    prix_vente_male_par_gramme: number;
    prix_oeuf: number;
}

export interface Lot {
    lot_id: string;
    date_ajout: string;
    nombre_initial_poulet: number;
    race: string;
    age_semaine: number;
    prix_achat: number;
    lot_parent: string | null;
    notes: string | null;
}

export interface DonneesLot {
    lot_id: string;
    date_ajout: string;
    nombre_initial_poulet: number;
    race: string;
    age_semaine: number;
    prix_achat: number;
    lot_parent?: string | null;
    notes?: string | null;
}

export interface DonneesMortalite {
    lot_id: string;
    date_mortalite: string;
    nombre_morts: number;
    strategie_depassement_sexe?: 'REPARTIR_AUTRE_SEXE' | 'SEULEMENT_POSSIBLE' | null;
    commentaire?: string | null;
}

export interface ConflitMortalite {
    sexe_cible: 'L' | 'V';
    sexe_cible_libelle: string;
    demande_total: number;
    wanted: {
        nb_morts_lahy: number;
        nb_morts_vavy: number;
        total: number;
    };
    disponibles: {
        nb_lahy: number;
        nb_vavy: number;
        total: number;
    };
    manque: {
        nb_lahy: number;
        nb_vavy: number;
    };
    sexe_manquant: 'L' | 'V' | null;
    sexe_manquant_libelle: string | null;
    sexe_complementaire: 'L' | 'V' | null;
    sexe_complementaire_libelle: string | null;
    option_partielle: {
        nbMortsLahy: number;
        nbMortsVavy: number;
        total: number;
    };
    option_avec_autre_sexe: {
        nbMortsLahy: number;
        nbMortsVavy: number;
        total: number;
    };
}

export interface Mortalite {
    mortalite_id: number;
    lot_id: string;
    date_mortalite: string;
    nombre_morts: number;
    nb_morts_lahy: number | null;
    nb_morts_vavy: number | null;
    sexe: string | null;
    commentaire: string | null;
}

export interface DonneesOeuf {
    lot_id: string;
    date_ponte: string;
    nombre_oeufs: number;
    remarque?: string | null;
}

export interface OeufRecense {
    lot_id: string;
    date_ponte: string;
    nombre_oeufs: number;
    remarque: string | null;
}

export interface Incubation {
    incubation_id: number;
    lot_id: string;
    date_ponte: string;
    nombre_oeufs: number;
    date_incubation: string;
    nb_lamokana: number;
    nb_lahy: number;
    nb_vavy: number;
    lot_enfant_id: string;
}

export interface SituationParLot {
    lot_id: string;
    race: string;
    lot_parent: string | null;
    nombre_poulets: number;
    nombre_lahy: number;
    nombre_vavy: number;
    morts_lahy: number;
    morts_vavy: number;
    prix_achat: number;
    nourriture_totale_grammes: number;
    cout_nourriture: number;
    morts: number;
    poids_moyen_grammes: number;
    valeur_poulets: number;
    oeufs_non_incubes: number;
    valeur_oeufs: number;
    benefice_estime: number;
}

export interface ReponseSituation {
    date_selectionnee: string;
    lots: SituationParLot[];
    resume: {
        total_lots: number;
        benefice_total_estime: number;
    };
}
