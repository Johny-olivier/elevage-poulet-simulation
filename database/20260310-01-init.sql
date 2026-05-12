
IF DB_ID(N'elevage_poulet') IS NULL
BEGIN
    CREATE DATABASE elevage_poulet;
END
GO

USE elevage_poulet;
GO

-- Evite d'envoyer "(x rows affected)" a chaque instruction
SET NOCOUNT ON;
GO

IF OBJECT_ID(N'dbo.v_stock_oeufs', N'V') IS NOT NULL
    DROP VIEW dbo.v_stock_oeufs;
GO

IF OBJECT_ID(N'dbo.trg_incubations_quantite', N'TR') IS NOT NULL
    DROP TRIGGER dbo.trg_incubations_quantite;
GO

IF OBJECT_ID(N'dbo.trg_mortalites_limite', N'TR') IS NOT NULL
    DROP TRIGGER dbo.trg_mortalites_limite;
GO

IF OBJECT_ID(N'dbo.incubations', N'U') IS NOT NULL
    DROP TABLE dbo.incubations;
GO
IF OBJECT_ID(N'dbo.oeufs_recenses', N'U') IS NOT NULL
    DROP TABLE dbo.oeufs_recenses;
GO
IF OBJECT_ID(N'dbo.mortalites_lot', N'U') IS NOT NULL
    DROP TABLE dbo.mortalites_lot;
GO
IF OBJECT_ID(N'dbo.parametres_economiques_race', N'U') IS NOT NULL
    DROP TABLE dbo.parametres_economiques_race;
GO
IF OBJECT_ID(N'dbo.suivi_croissance_race', N'U') IS NOT NULL
    DROP TABLE dbo.suivi_croissance_race;
GO
IF OBJECT_ID(N'dbo.lots', N'U') IS NOT NULL
    DROP TABLE dbo.lots;
GO
IF OBJECT_ID(N'dbo.races', N'U') IS NOT NULL
    DROP TABLE dbo.races;
GO


-- races
CREATE TABLE dbo.races (
    race NVARCHAR(10) NOT NULL,
    libelle NVARCHAR(100) NULL,
    description NVARCHAR(255) NULL,
    duree_incubation_jours INT NOT NULL CONSTRAINT DF_races_duree_incubation DEFAULT (21),
    capacite_pondaison INT NOT NULL CONSTRAINT DF_races_capacite_pondaison DEFAULT (0),
    pourcentage_lamokana DECIMAL(5, 2) NOT NULL CONSTRAINT DF_races_lamokana DEFAULT (0),
    pourcentage_incubation DECIMAL(5, 2) NOT NULL CONSTRAINT DF_races_pourcentage_incubation DEFAULT (45),
    sexe_mortalite CHAR(1) NOT NULL CONSTRAINT DF_races_sexe_mortalite DEFAULT ('L'),
    pourcentage_mortalite DECIMAL(5, 2) NOT NULL CONSTRAINT DF_races_pourcentage_mortalite DEFAULT (50),
    sexe_incubation CHAR(1) NOT NULL CONSTRAINT DF_races_sexe_incubation DEFAULT ('L'),
    CONSTRAINT PK_races PRIMARY KEY (race)
    ,CONSTRAINT CK_races_duree_incubation CHECK (duree_incubation_jours >= 0)
    ,CONSTRAINT CK_races_capacite_pondaison CHECK (capacite_pondaison >= 0)
    ,CONSTRAINT CK_races_lamokana CHECK (pourcentage_lamokana >= 0 AND pourcentage_lamokana <= 100)
    ,CONSTRAINT CK_races_pourcentage_incubation CHECK (pourcentage_incubation >= 0 AND pourcentage_incubation <= 100)
    ,CONSTRAINT CK_races_sexe_mortalite CHECK (sexe_mortalite IN ('L','V'))
    ,CONSTRAINT CK_races_pourcentage_mortalite CHECK (pourcentage_mortalite >= 0 AND pourcentage_mortalite <= 100)
    ,CONSTRAINT CK_races_sexe_incubation CHECK (sexe_incubation IN ('L','V'))
);
GO

-- lots
CREATE TABLE dbo.lots (
    lot_id NVARCHAR(30) NOT NULL,
    date_ajout DATE NOT NULL,
    nombre_initial_poulet INT NOT NULL,
    race NVARCHAR(10) NOT NULL,
    age_semaine INT NOT NULL CONSTRAINT DF_lots_age_semaine DEFAULT (0),
    prix_achat DECIMAL(18, 2) NOT NULL CONSTRAINT DF_lots_prix_achat DEFAULT (0),
    lot_parent NVARCHAR(30) NULL,
    notes NVARCHAR(255) NULL,
    CONSTRAINT PK_lots PRIMARY KEY (lot_id),
    CONSTRAINT FK_lots_race FOREIGN KEY (race) REFERENCES dbo.races(race) ON DELETE CASCADE,
    -- SQL Server refuse ON DELETE CASCADE sur une FK auto-referencee quand il y a d'autres cascades
    -- (erreur "multiple cascade paths"). On supprime donc les descendants en SQL (CTE) cote backend.
    CONSTRAINT FK_lots_parent FOREIGN KEY (lot_parent) REFERENCES dbo.lots(lot_id),
    CONSTRAINT CK_lots_nombre_initial CHECK (nombre_initial_poulet >= 0),
    CONSTRAINT CK_lots_age_semaine CHECK (age_semaine >= 0),
    CONSTRAINT CK_lots_prix_achat CHECK (prix_achat >= 0),
    CONSTRAINT CK_lots_parent_not_self CHECK (lot_parent IS NULL OR lot_parent <> lot_id)
);
GO

-- suivi de croissance
CREATE TABLE dbo.suivi_croissance_race (
    race NVARCHAR(10) NOT NULL,
    semaine INT NOT NULL,
    variation_poids DECIMAL(10, 2) NOT NULL,
    nourriture_semaine DECIMAL(10, 2) NULL,
    CONSTRAINT PK_suivi_croissance_race PRIMARY KEY (race, semaine),
    CONSTRAINT FK_suivi_croissance_race_race FOREIGN KEY (race) REFERENCES dbo.races(race) ON DELETE CASCADE,
    CONSTRAINT CK_suivi_croissance_semaine CHECK (semaine >= 0),
    CONSTRAINT CK_suivi_croissance_poids CHECK (variation_poids >= 0),
    CONSTRAINT CK_suivi_croissance_nourriture CHECK (
        (semaine = 0 AND nourriture_semaine IS NULL)
        OR
        (semaine > 0 AND nourriture_semaine IS NOT NULL AND nourriture_semaine >= 0)
    )
);
GO

-- parametre economique
CREATE TABLE dbo.parametres_economiques_race (
    race NVARCHAR(10) NOT NULL,
    prix_nourriture_par_gramme DECIMAL(18, 2) NOT NULL,
    prix_vente_femelle_par_gramme DECIMAL(18, 2) NOT NULL,
    prix_vente_male_par_gramme DECIMAL(18, 2) NOT NULL,
    prix_oeuf DECIMAL(18, 2) NOT NULL,
    CONSTRAINT PK_parametres_economiques_race PRIMARY KEY (race),
    CONSTRAINT FK_parametres_economiques_race_race FOREIGN KEY (race) REFERENCES dbo.races(race) ON DELETE CASCADE,
    CONSTRAINT CK_parametres_prix_nourriture CHECK (prix_nourriture_par_gramme >= 0),
    CONSTRAINT CK_parametres_prix_vente_femelle CHECK (prix_vente_femelle_par_gramme >= 0),
    CONSTRAINT CK_parametres_prix_vente_male CHECK (prix_vente_male_par_gramme >= 0),
    CONSTRAINT CK_parametres_prix_oeuf CHECK (prix_oeuf >= 0)
);
GO

-- mortalité lot
CREATE TABLE dbo.mortalites_lot (
    mortalite_id BIGINT IDENTITY(1, 1) NOT NULL,
    lot_id NVARCHAR(30) NOT NULL,
    date_mortalite DATE NOT NULL,
    nombre_morts INT NOT NULL,
    nb_morts_lahy INT NULL,
    nb_morts_vavy INT NULL,
    sexe CHAR(1) NULL,
    commentaire NVARCHAR(255) NULL,
    CONSTRAINT PK_mortalites_lot PRIMARY KEY (mortalite_id),
    CONSTRAINT FK_mortalites_lot_lot FOREIGN KEY (lot_id) REFERENCES dbo.lots(lot_id) ON DELETE CASCADE,
    CONSTRAINT CK_mortalites_lot_nombre_morts CHECK (nombre_morts > 0),
    CONSTRAINT CK_mortalites_lot_morts_lahy CHECK (nb_morts_lahy IS NULL OR nb_morts_lahy >= 0),
    CONSTRAINT CK_mortalites_lot_morts_vavy CHECK (nb_morts_vavy IS NULL OR nb_morts_vavy >= 0),
    CONSTRAINT CK_mortalites_lot_sexe CHECK (sexe IN ('L', 'V') OR sexe IS NULL)
);
GO

-- Oeufs recenses par lot et date de ponte
CREATE TABLE dbo.oeufs_recenses (
    lot_id NVARCHAR(30) NOT NULL,
    date_ponte DATE NOT NULL,
    nombre_oeufs INT NOT NULL,
    remarque NVARCHAR(255) NULL,
    CONSTRAINT PK_oeufs_recenses PRIMARY KEY (lot_id, date_ponte),
    CONSTRAINT FK_oeufs_recenses_lot FOREIGN KEY (lot_id) REFERENCES dbo.lots(lot_id) ON DELETE CASCADE,
    CONSTRAINT CK_oeufs_recenses_nombre_oeufs CHECK (nombre_oeufs >= 0)
);
GO

-- incubations
CREATE TABLE dbo.incubations (
    incubation_id BIGINT IDENTITY(1, 1) NOT NULL,
    lot_id NVARCHAR(30) NOT NULL,
    date_ponte DATE NOT NULL,
    nombre_oeufs INT NOT NULL,
    date_incubation DATE NOT NULL,
    nb_lamokana INT NOT NULL CONSTRAINT DF_incubations_lamokana DEFAULT (0),
    nb_lahy INT NOT NULL CONSTRAINT DF_incubations_lahy DEFAULT (0),
    nb_vavy INT NOT NULL CONSTRAINT DF_incubations_vavy DEFAULT (0),
    CONSTRAINT PK_incubations PRIMARY KEY (incubation_id),
    CONSTRAINT FK_incubations_ponte FOREIGN KEY (lot_id, date_ponte) REFERENCES dbo.oeufs_recenses(lot_id, date_ponte) ON DELETE CASCADE,
    CONSTRAINT CK_incubations_nombre_oeufs CHECK (nombre_oeufs > 0),
    CONSTRAINT CK_incubations_dates CHECK (date_incubation >= date_ponte),
    CONSTRAINT CK_incubations_lamokana CHECK (nb_lamokana >= 0 AND nb_lamokana <= nombre_oeufs),
    CONSTRAINT CK_incubations_lahy CHECK (nb_lahy >= 0),
    CONSTRAINT CK_incubations_vavy CHECK (nb_vavy >= 0),
    CONSTRAINT CK_incubations_sexes CHECK (nb_lahy + nb_vavy = nombre_oeufs - nb_lamokana)
);
GO

CREATE INDEX IX_lots_race ON dbo.lots(race);
GO
CREATE INDEX IX_mortalites_lot_date ON dbo.mortalites_lot(lot_id, date_mortalite);
GO
CREATE INDEX IX_incubations_lot_date_incubation ON dbo.incubations(lot_id, date_incubation);
GO

-- trigger pour verifier que le nombre de mort ne depasse pas le nombre initiale de poulet
CREATE TRIGGER dbo.trg_mortalites_limite
ON dbo.mortalites_lot
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM (
            SELECT DISTINCT lot_id
            FROM inserted
        ) AS i
        JOIN dbo.lots AS l
            ON l.lot_id = i.lot_id
        -- CROSS APPLY = sous-requete calculee pour chaque lot insere/modifie
        CROSS APPLY (
            SELECT ISNULL(SUM(m.nombre_morts), 0) AS total_morts
            FROM dbo.mortalites_lot AS m
            WHERE m.lot_id = i.lot_id
        ) AS t
        WHERE t.total_morts > l.nombre_initial_poulet
    )
    BEGIN
        THROW 50010, N'Le total des morts depasse le nombre initial du lot.', 1;
    END
END;
GO

-- trigger pour verifier que le nombre des oeufs incubés ne depassent pas celle qui sont pondu
CREATE TRIGGER dbo.trg_incubations_quantite
ON dbo.incubations
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM (
            SELECT DISTINCT lot_id, date_ponte
            FROM inserted
        ) AS i
        JOIN dbo.oeufs_recenses AS o
            ON o.lot_id = i.lot_id
           AND o.date_ponte = i.date_ponte
        -- CROSS APPLY = somme des incubations pour la meme ponte
        CROSS APPLY (
            SELECT ISNULL(SUM(inc.nombre_oeufs), 0) AS total_incubes
            FROM dbo.incubations AS inc
            WHERE inc.lot_id = i.lot_id
              AND inc.date_ponte = i.date_ponte
        ) AS t
        WHERE t.total_incubes > o.nombre_oeufs
    )
    BEGIN
        THROW 50020, N'Le nombre d''oeufs incubes depasse les oeufs recenses.', 1;
    END
END;
GO

-- vu stock oeufs
CREATE VIEW dbo.v_stock_oeufs
AS
SELECT
    o.lot_id,
    o.date_ponte,
    o.nombre_oeufs AS oeufs_recenses,
    ISNULL(SUM(i.nombre_oeufs), 0) AS oeufs_incubes,
    -- stock = recenses - incubes
    o.nombre_oeufs - ISNULL(SUM(i.nombre_oeufs), 0) AS oeufs_non_incubes
FROM dbo.oeufs_recenses AS o
LEFT JOIN dbo.incubations AS i
    ON i.lot_id = o.lot_id
   AND i.date_ponte = o.date_ponte
GROUP BY
    o.lot_id,
    o.date_ponte,
    o.nombre_oeufs;
GO
