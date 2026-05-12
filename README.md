# Élevage Poulet Simulation

Simulation d'un système de gestion d'élevage de poulets.

## Description du Projet
Ce projet regroupe 3 couches : **SQL Server (Docker)**, **Backend Node/Express**, **Frontend Angular**.

## Ordre de lecture
1. `sujet.txt` : cahier des charges (contexte métier).
2. `database/20260310-01-init.sql` : schéma + contraintes + triggers + view.
3. `database/20260310-02-alter_cascade.sql` : ajustements FK en cascade.
4. `database/20260310-03-data.sql` : petites données de test.
5. `database/20260310-03-verification.md` : calculs attendus (pour vérifier la logique).
6. `backend/src/*` : API Node/Express (controllers/services/repositories).
7. `frontend/src/*` : application Angular (UI + logique).

## Démarrer la base SQL Server (Docker)
Le script `database/cmd-docker.sh` contient les commandes.

Ordre d'exécution :
1. Créer ou démarrer le conteneur SQL Server.
2. Copier les scripts dans le conteneur.
3. Exécuter les scripts **dans l'ordre** :
   - `20260310-01-init.sql`
   - `20260310-02-alter_cascade.sql`
   - `20260310-03-data.sql`

## Backend (Node.js / Express)
Chemin principal :
`index.js` -> `src/server.js` -> `src/app.js`

- `server.js` lance l'API avec `app.listen(port, callback)`.
- `app.js` configure les middlewares (CORS + JSON) et les routes `/api`.
- Architecture métier :
  - `controllers/` -> reçoit la requête HTTP
  - `services/` -> logique métier
  - `repositories/` -> requêtes SQL

### Configuration
Le backend lit `.env` via **dotenv**. Exemple :
```
PORT=3000
DB_USER=sa
DB_PASSWORD=MonMotDePasse123!
DB_SERVER=127.0.0.1
DB_PORT=1433
DB_NAME=elevage_poulet
```

### Lancer l'API
```bash
cd backend
npm install
npm run dev
```

L'API démarre sur `http://localhost:3000`.

## Frontend (Angular)
Le routing principal est dans `frontend/src/app/app.routes.ts`.

### Lancer le frontend
```bash
cd frontend
npm install
npm start
```

Front disponible sur `http://localhost:4200`.

## Notes utiles
- Les dates sont au format `YYYY-MM-DD`.
- Les parties SQL avancées (CTE récursif, MERGE, triggers) sont commentées dans :
  - `database/20260310-01-init.sql`
  - `backend/src/repositories/elevageRepository.js`
