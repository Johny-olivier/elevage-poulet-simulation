
# Voir les conteneurs actifs et les ports
docker ps

# Si 1433 est deja pris par un autre projet, arreter l'autre conteneur
docker stop sqlserver

# Creation du conteneur du projet (choisir UNE commande) port normal (1433)
docker run -d \
  --name sqlserver-elevage \
  -e "ACCEPT_EULA=Y" \
  -e "MSSQL_SA_PASSWORD=MonMotDePasse123!" \
  -p 1433:1433 \
  mcr.microsoft.com/mssql/server:2022-latest

# port alternatif (14330)
docker run -d \
  --name sqlserver-elevage \
  -e "ACCEPT_EULA=Y" \
  -e "MSSQL_SA_PASSWORD=MonMotDePasse123!" \
  -p 14330:1433 \
  mcr.microsoft.com/mssql/server:2022-latest

# Usage quotidien: demarrer / arreter
docker start sqlserver-elevage
docker stop sqlserver-elevage

# Copier les scripts SQL dans le conteneur
docker cp database/20260310-01-init.sql sqlserver-elevage:/tmp/init.sql
docker cp database/20260310-02-alter_cascade.sql sqlserver-elevage:/tmp/alter_cascade.sql
docker cp database/20260310-03-data.sql sqlserver-elevage:/tmp/data.sql

# Executer init.sql puis alter table puis data.sql
docker exec sqlserver-elevage /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "MonMotDePasse123!" -C -i /tmp/init.sql

docker exec sqlserver-elevage /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "MonMotDePasse123!" -C -i /tmp/alter_cascade.sql

docker exec sqlserver-elevage /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "MonMotDePasse123!" -C -i /tmp/data.sql


# Verification rapide
docker exec sqlserver-elevage /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "MonMotDePasse123!" -C \
  -Q "USE elevage_poulet; SELECT COUNT(*) AS total_lots FROM dbo.lots;"

# Reinitialisation complete (supprime conteneur + donnees internes)
docker rm -f sqlserver-elevage
