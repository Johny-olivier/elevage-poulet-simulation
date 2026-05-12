USE elevage_poulet;
GO

SET NOCOUNT ON;
GO

DELETE FROM dbo.incubations;
DELETE FROM dbo.oeufs_recenses;
DELETE FROM dbo.mortalites_lot;
DELETE FROM dbo.lots;
DELETE FROM dbo.parametres_economiques_race;
DELETE FROM dbo.suivi_croissance_race;
DELETE FROM dbo.races;
GO

-- Jeu de donnees REALISTE mais simple a verifier
-- Convention metier:
-- S0 = poids initial (g)
-- S1..Sn = gain hebdomadaire (g)

-- 1) Races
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
) VALUES
(N'BORBONEZE', N'Borboneze', N'Race de test avec table de croissance complete', 30, 40, 0.00, 45.00, 'L', 80.00, 'L');
GO

-- 2) Parametres economiques (Ar)
INSERT INTO dbo.parametres_economiques_race (
    race,
    prix_nourriture_par_gramme,
    prix_vente_femelle_par_gramme,
    prix_vente_male_par_gramme,
    prix_oeuf
) VALUES
(N'BORBONEZE', 5.00, 15.00, 20.00, 500.00);
GO

-- 3b) Suivi croissance (BORBONEZE: S0..S25)
INSERT INTO dbo.suivi_croissance_race (race, semaine, variation_poids, nourriture_semaine) VALUES
(N'BORBONEZE', 0, 50.00, NULL),
(N'BORBONEZE', 1, 20.00, 75.00),
(N'BORBONEZE', 2, 25.00, 80.00),
(N'BORBONEZE', 3, 30.00, 100.00),
(N'BORBONEZE', 4, 40.00, 150.00),
(N'BORBONEZE', 5, 80.00, 170.00),
(N'BORBONEZE', 6, 85.00, 190.00),
(N'BORBONEZE', 7, 100.00, 200.00),
(N'BORBONEZE', 8, 100.00, 250.00),
(N'BORBONEZE', 9, 90.00, 270.00),
(N'BORBONEZE', 10, 140.00, 290.00),
(N'BORBONEZE', 11, 200.00, 300.00),
(N'BORBONEZE', 12, 220.00, 370.00),
(N'BORBONEZE', 13, 265.00, 390.00),
(N'BORBONEZE', 14, 285.00, 350.00),
(N'BORBONEZE', 15, 300.00, 300.00),
(N'BORBONEZE', 16, 350.00, 450.00),
(N'BORBONEZE', 17, 400.00, 500.00),
(N'BORBONEZE', 18, 420.00, 400.00),
(N'BORBONEZE', 19, 430.00, 500.00),
(N'BORBONEZE', 20, 500.00, 500.00),
(N'BORBONEZE', 21, 530.00, 650.00),
(N'BORBONEZE', 22, 600.00, 600.00),
(N'BORBONEZE', 23, 400.00, 750.00),
(N'BORBONEZE', 24, 100.00, 750.00),
(N'BORBONEZE', 25, 0.00, 600.00);
GO

-- 4) Lot examen (Borboneze)
-- Prix achat unitaire = 500 Ar => total lot = 500 * 500 = 250 000 Ar
INSERT INTO dbo.lots (lot_id, date_ajout, nombre_initial_poulet, race, age_semaine, prix_achat) VALUES
(N'LOT-1', '2026-01-01', 500, N'BORBONEZE', 0, 250000.00);
GO

-- 5) Mortalites (Maty)
INSERT INTO dbo.mortalites_lot (lot_id, date_mortalite, nombre_morts, nb_morts_lahy, nb_morts_vavy, sexe, commentaire) VALUES
(N'LOT-1', '2026-02-01', 15, 0, 15, 'V', N'Maty');
GO

-- 6) Ponte (Nahazo atody)
INSERT INTO dbo.oeufs_recenses (lot_id, date_ponte, nombre_oeufs, remarque) VALUES
(N'LOT-1', '2026-02-02', 100, N'Nahazo atody'),
(N'LOT-1', '2026-02-15', 150, N'Nahazo atody');
GO

-- 7) Incubations auto (Nb jour foy = 30, lamokana 0%, lahy 45%, vavy 55%)
SET IDENTITY_INSERT dbo.incubations ON;
INSERT INTO dbo.incubations (
    incubation_id,
    lot_id,
    date_ponte,
    nombre_oeufs,
    date_incubation,
    nb_lamokana,
    nb_lahy,
    nb_vavy
) VALUES
(70001, N'LOT-1', '2026-02-02', 100, '2026-03-04', 0, 45, 55),
(70002, N'LOT-1', '2026-02-15', 150, '2026-03-17', 0, 68, 82);
SET IDENTITY_INSERT dbo.incubations OFF;
GO

-- 8) Lots enfants (issus des incubations)
INSERT INTO dbo.lots (lot_id, date_ajout, nombre_initial_poulet, race, age_semaine, prix_achat, lot_parent, notes) VALUES
(N'ECLO-70001', '2026-03-04', 100, N'BORBONEZE', 0, 0, N'LOT-1', N'Auto incubation 2026-02-02'),
(N'ECLO-70002', '2026-03-17', 150, N'BORBONEZE', 0, 0, N'LOT-1', N'Auto incubation 2026-02-15');
GO
