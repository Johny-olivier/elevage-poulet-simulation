USE elevage_poulet;
GO

-- Applique ON DELETE CASCADE sur les FK existantes sans recreer toute la base.
-- Note: la FK lots.lot_parent reste sans cascade (self-reference + autres cascades => multiple cascade paths).

-- Ajout des nouvelles colonnes metier sur races
IF COL_LENGTH('dbo.races', 'duree_incubation_jours') IS NULL
    ALTER TABLE dbo.races ADD duree_incubation_jours INT NOT NULL CONSTRAINT DF_races_duree_incubation DEFAULT (21);
IF COL_LENGTH('dbo.races', 'capacite_pondaison') IS NULL
    ALTER TABLE dbo.races ADD capacite_pondaison INT NOT NULL CONSTRAINT DF_races_capacite_pondaison DEFAULT (0);
IF COL_LENGTH('dbo.races', 'pourcentage_lamokana') IS NULL
    ALTER TABLE dbo.races ADD pourcentage_lamokana DECIMAL(5,2) NOT NULL CONSTRAINT DF_races_lamokana DEFAULT (0);
IF COL_LENGTH('dbo.races', 'pourcentage_incubation') IS NULL
BEGIN
    IF COL_LENGTH('dbo.races', 'pourcentage_lahy') IS NOT NULL
        EXEC sp_rename 'dbo.races.pourcentage_lahy', 'pourcentage_incubation', 'COLUMN';
    ELSE
        ALTER TABLE dbo.races ADD pourcentage_incubation DECIMAL(5,2) NOT NULL CONSTRAINT DF_races_pourcentage_incubation DEFAULT (45);
END
IF NOT EXISTS (
    SELECT 1
    FROM sys.default_constraints dc
    INNER JOIN sys.columns c
        ON dc.parent_object_id = c.object_id
       AND dc.parent_column_id = c.column_id
    WHERE dc.parent_object_id = OBJECT_ID(N'dbo.races')
      AND c.name = N'pourcentage_incubation'
)
    ALTER TABLE dbo.races
    ADD CONSTRAINT DF_races_pourcentage_incubation DEFAULT (45) FOR pourcentage_incubation;
IF COL_LENGTH('dbo.races', 'sexe_mortalite') IS NULL
    ALTER TABLE dbo.races ADD sexe_mortalite CHAR(1) NOT NULL CONSTRAINT DF_races_sexe_mortalite DEFAULT ('L');
IF COL_LENGTH('dbo.races', 'pourcentage_mortalite') IS NULL
    ALTER TABLE dbo.races ADD pourcentage_mortalite DECIMAL(5,2) NOT NULL CONSTRAINT DF_races_pourcentage_mortalite DEFAULT (50);
IF COL_LENGTH('dbo.races', 'sexe_incubation') IS NULL
    ALTER TABLE dbo.races ADD sexe_incubation CHAR(1) NOT NULL CONSTRAINT DF_races_sexe_incubation DEFAULT ('L');
GO

-- Parametres economiques: separation du prix de vente femelle / male.
IF COL_LENGTH('dbo.parametres_economiques_race', 'prix_vente_femelle_par_gramme') IS NULL
    ALTER TABLE dbo.parametres_economiques_race ADD prix_vente_femelle_par_gramme DECIMAL(18,2) NOT NULL CONSTRAINT DF_parametres_prix_vente_femelle DEFAULT (0);
IF COL_LENGTH('dbo.parametres_economiques_race', 'prix_vente_male_par_gramme') IS NULL
    ALTER TABLE dbo.parametres_economiques_race ADD prix_vente_male_par_gramme DECIMAL(18,2) NOT NULL CONSTRAINT DF_parametres_prix_vente_male DEFAULT (0);
GO

IF COL_LENGTH('dbo.parametres_economiques_race', 'prix_vente_poulet_par_gramme') IS NOT NULL
BEGIN
    -- SQL Server valide parfois les noms de colonnes du batch avant d'executer le IF.
    -- On passe donc par du SQL dynamique pour rester compatible:
    -- - avec l'ancien schema (colonne encore presente)
    -- - avec le nouveau schema cree directement par init.sql
    EXEC(N'
        UPDATE dbo.parametres_economiques_race
        SET
            prix_vente_femelle_par_gramme = prix_vente_poulet_par_gramme,
            prix_vente_male_par_gramme = prix_vente_poulet_par_gramme;
    ');

    IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_parametres_prix_vente')
        ALTER TABLE dbo.parametres_economiques_race DROP CONSTRAINT CK_parametres_prix_vente;

    EXEC(N'
        ALTER TABLE dbo.parametres_economiques_race
        DROP COLUMN prix_vente_poulet_par_gramme;
    ');
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_parametres_prix_vente_femelle')
    ALTER TABLE dbo.parametres_economiques_race
    ADD CONSTRAINT CK_parametres_prix_vente_femelle CHECK (prix_vente_femelle_par_gramme >= 0);
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_parametres_prix_vente_male')
    ALTER TABLE dbo.parametres_economiques_race
    ADD CONSTRAINT CK_parametres_prix_vente_male CHECK (prix_vente_male_par_gramme >= 0);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_races_sexe_mortalite')
    ALTER TABLE dbo.races
    ADD CONSTRAINT CK_races_sexe_mortalite CHECK (sexe_mortalite IN ('L','V'));
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_races_pourcentage_mortalite')
    ALTER TABLE dbo.races
    ADD CONSTRAINT CK_races_pourcentage_mortalite CHECK (pourcentage_mortalite >= 0 AND pourcentage_mortalite <= 100);
IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_races_lahy')
    ALTER TABLE dbo.races DROP CONSTRAINT CK_races_lahy;
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_races_pourcentage_incubation')
    ALTER TABLE dbo.races
    ADD CONSTRAINT CK_races_pourcentage_incubation CHECK (pourcentage_incubation >= 0 AND pourcentage_incubation <= 100);
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_races_sexe_incubation')
    ALTER TABLE dbo.races
    ADD CONSTRAINT CK_races_sexe_incubation CHECK (sexe_incubation IN ('L','V'));
GO

-- Ajout des colonnes sur incubations (lamokana + sexes)
IF COL_LENGTH('dbo.incubations', 'nb_lamokana') IS NULL
    ALTER TABLE dbo.incubations ADD nb_lamokana INT NOT NULL CONSTRAINT DF_incubations_lamokana DEFAULT (0);
IF COL_LENGTH('dbo.incubations', 'nb_lahy') IS NULL
    ALTER TABLE dbo.incubations ADD nb_lahy INT NOT NULL CONSTRAINT DF_incubations_lahy DEFAULT (0);
IF COL_LENGTH('dbo.incubations', 'nb_vavy') IS NULL
    ALTER TABLE dbo.incubations ADD nb_vavy INT NOT NULL CONSTRAINT DF_incubations_vavy DEFAULT (0);
GO

-- Ajout sexe sur mortalites (L/V)
IF COL_LENGTH('dbo.mortalites_lot', 'sexe') IS NULL
    ALTER TABLE dbo.mortalites_lot ADD sexe CHAR(1) NULL;
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_mortalites_lot_sexe')
    ALTER TABLE dbo.mortalites_lot
    ADD CONSTRAINT CK_mortalites_lot_sexe CHECK (sexe IN ('L','V') OR sexe IS NULL);
GO

-- Ajout des colonnes nb morts L/V
IF COL_LENGTH('dbo.mortalites_lot', 'nb_morts_lahy') IS NULL
    ALTER TABLE dbo.mortalites_lot ADD nb_morts_lahy INT NULL;
IF COL_LENGTH('dbo.mortalites_lot', 'nb_morts_vavy') IS NULL
    ALTER TABLE dbo.mortalites_lot ADD nb_morts_vavy INT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_mortalites_lot_morts_lahy')
    ALTER TABLE dbo.mortalites_lot
    ADD CONSTRAINT CK_mortalites_lot_morts_lahy CHECK (nb_morts_lahy IS NULL OR nb_morts_lahy >= 0);
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = N'CK_mortalites_lot_morts_vavy')
    ALTER TABLE dbo.mortalites_lot
    ADD CONSTRAINT CK_mortalites_lot_morts_vavy CHECK (nb_morts_vavy IS NULL OR nb_morts_vavy >= 0);
GO

IF OBJECT_ID(N'dbo.incubations', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_incubations_ponte')
        ALTER TABLE dbo.incubations DROP CONSTRAINT FK_incubations_ponte;

    ALTER TABLE dbo.incubations
    ADD CONSTRAINT FK_incubations_ponte
        FOREIGN KEY (lot_id, date_ponte)
        REFERENCES dbo.oeufs_recenses(lot_id, date_ponte)
        ON DELETE CASCADE;
END
GO

IF OBJECT_ID(N'dbo.oeufs_recenses', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_oeufs_recenses_lot')
        ALTER TABLE dbo.oeufs_recenses DROP CONSTRAINT FK_oeufs_recenses_lot;

    ALTER TABLE dbo.oeufs_recenses
    ADD CONSTRAINT FK_oeufs_recenses_lot
        FOREIGN KEY (lot_id)
        REFERENCES dbo.lots(lot_id)
        ON DELETE CASCADE;
END
GO

IF OBJECT_ID(N'dbo.mortalites_lot', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_mortalites_lot_lot')
        ALTER TABLE dbo.mortalites_lot DROP CONSTRAINT FK_mortalites_lot_lot;

    ALTER TABLE dbo.mortalites_lot
    ADD CONSTRAINT FK_mortalites_lot_lot
        FOREIGN KEY (lot_id)
        REFERENCES dbo.lots(lot_id)
        ON DELETE CASCADE;
END
GO

IF OBJECT_ID(N'dbo.parametres_economiques_race', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_parametres_economiques_race_race')
        ALTER TABLE dbo.parametres_economiques_race DROP CONSTRAINT FK_parametres_economiques_race_race;

    ALTER TABLE dbo.parametres_economiques_race
    ADD CONSTRAINT FK_parametres_economiques_race_race
        FOREIGN KEY (race)
        REFERENCES dbo.races(race)
        ON DELETE CASCADE;
END
GO

IF OBJECT_ID(N'dbo.suivi_croissance_race', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_suivi_croissance_race_race')
        ALTER TABLE dbo.suivi_croissance_race DROP CONSTRAINT FK_suivi_croissance_race_race;

    ALTER TABLE dbo.suivi_croissance_race
    ADD CONSTRAINT FK_suivi_croissance_race_race
        FOREIGN KEY (race)
        REFERENCES dbo.races(race)
        ON DELETE CASCADE;
END
GO

-- Backfill des mortalites: calcule nb_morts_lahy/vavy selon la race quand ils sont absents.
IF OBJECT_ID(N'dbo.mortalites_lot', N'U') IS NOT NULL
BEGIN
    UPDATE m
    SET
        nb_morts_lahy = calc.nb_morts_lahy,
        nb_morts_vavy = calc.nb_morts_vavy,
        sexe = calc.sexe
    FROM dbo.mortalites_lot AS m
    INNER JOIN dbo.lots AS l
        ON l.lot_id = m.lot_id
    INNER JOIN dbo.races AS r
        ON r.race = l.race
    LEFT JOIN dbo.incubations AS inc
        ON CONCAT('ECLO-', CAST(inc.incubation_id AS NVARCHAR(20))) = l.lot_id
    CROSS APPLY (
        SELECT
            CASE
                WHEN (inc.nb_lahy IS NOT NULL OR inc.nb_vavy IS NOT NULL)
                    THEN CAST(ROUND(m.nombre_morts * (CAST(inc.nb_lahy AS FLOAT)) / NULLIF(inc.nb_lahy + inc.nb_vavy, 0), 0) AS INT)
                WHEN l.lot_parent IS NULL
                    THEN 0
                WHEN r.sexe_mortalite = 'L'
                    THEN CAST(ROUND(m.nombre_morts * r.pourcentage_mortalite / 100.0, 0) AS INT)
                ELSE
                    m.nombre_morts - CAST(ROUND(m.nombre_morts * r.pourcentage_mortalite / 100.0, 0) AS INT)
            END AS nb_morts_lahy,
            CASE
                WHEN (inc.nb_lahy IS NOT NULL OR inc.nb_vavy IS NOT NULL)
                    THEN m.nombre_morts - CAST(ROUND(m.nombre_morts * (CAST(inc.nb_lahy AS FLOAT)) / NULLIF(inc.nb_lahy + inc.nb_vavy, 0), 0) AS INT)
                WHEN l.lot_parent IS NULL
                    THEN m.nombre_morts
                WHEN r.sexe_mortalite = 'L'
                    THEN m.nombre_morts - CAST(ROUND(m.nombre_morts * r.pourcentage_mortalite / 100.0, 0) AS INT)
                ELSE
                    CAST(ROUND(m.nombre_morts * r.pourcentage_mortalite / 100.0, 0) AS INT)
            END AS nb_morts_vavy,
            CASE
                WHEN l.lot_parent IS NULL THEN 'V'
                ELSE r.sexe_mortalite
            END AS sexe
    ) AS calc
    WHERE (m.nb_morts_lahy IS NULL OR m.nb_morts_vavy IS NULL);
END
GO

IF OBJECT_ID(N'dbo.lots', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_lots_parent')
        ALTER TABLE dbo.lots DROP CONSTRAINT FK_lots_parent;

    IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_lots_race')
        ALTER TABLE dbo.lots DROP CONSTRAINT FK_lots_race;

    ALTER TABLE dbo.lots
    ADD CONSTRAINT FK_lots_race
        FOREIGN KEY (race)
        REFERENCES dbo.races(race)
        ON DELETE CASCADE;

    ALTER TABLE dbo.lots
    ADD CONSTRAINT FK_lots_parent
        FOREIGN KEY (lot_parent)
        REFERENCES dbo.lots(lot_id);
END
GO
