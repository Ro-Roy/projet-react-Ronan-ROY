# Ronan ROY- Formations internes

Le catalogue permet de publier des formations et leurs sessions, de demander une inscription, de la faire valider par un manager, de gérer la liste d’attente et d’obtenir une attestation après émargement. Les administrateurs disposent aussi des statistiques et de la gestion des utilisateurs.

## Démarrage

Installer la version de Node indiquée dans `.nvmrc`, npm et Docker avec Compose. Les ports 5123, 8080 et 5432 doivent être disponibles.

Dans `backend/`, copier `.env.example` vers `.env` (`cp .env.example .env` ou `Copy-Item .env.example .env` sous PowerShell). Renseigner `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `POSTGRES_PASSWORD` et un `JWT_SECRET` d’au moins 32 caractères. Le compte administrateur initial est créé au premier démarrage.

```sh
cd backend
docker compose up --build -d
cd ..
nvm use 26.13.1
npm ci
npm run dev
```

Ouvrir **http://localhost:5123** et se connecter avec le compte initial. Swagger est disponible sur http://localhost:8080/swagger-ui.html. La base neuve démarre avec un catalogue vide.

## Démarche de refactoring

J’ai commencé par relire les écrans fournis et les comparer aux routes Swagger et aux DTO Java. Ça m’a permis de repérer les différences avec le bouchon, notamment sur le détail d’une session. L’API masque les participants aux personnes qui ne peuvent pas les consulter. Je me suis appuyé sur cette liste pour proposer l’émargement au formateur lorsqu’il y a des inscrits, en laissant au backend le contrôle des droits.

J’ai ensuite branché la connexion et les appels métier sur un client HTTP commun. J’ai gardé les jetons en mémoire et centralisé leur renouvellement pour éviter que plusieurs appels relancent la connexion en même temps. Quand le renouvellement est refusé, l’application ramène l’utilisateur à la page de connexion et lui indique que sa session a expiré.

En reprenant les écrans, j’ai extrait les éléments qui revenaient dans plusieurs pages, comme les boutons, les champs, les cartes et les tableaux. J’ai repris leurs styles Sass et ajouté des stories pour pouvoir examiner leurs variantes indépendamment des pages. J’ai aussi traité les cas que le bouchon rendait moins visibles, par exemple un chargement en cours, une erreur récupérable ou une suppression à confirmer.

J’ai ajouté la gestion des utilisateurs en réutilisant ces composants. Puis j’ai vérifié le rendu depuis une copie propre, avec les tests fournis et des parcours Playwright contre le backend réel. Ces parcours couvrent notamment la création et la suppression d’un compte, la promotion depuis la liste d’attente et l’accès à l’attestation après l’émargement.
