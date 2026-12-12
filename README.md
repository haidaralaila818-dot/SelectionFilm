# Système de recommandation de films et livres

Application web full-stack permettant de noter des films et des livres, et d'obtenir des recommandations personnalisées grâce au **filtrage collaboratif basé sur les utilisateurs**.

## Fonctionnalités

- Consultation de la liste des œuvres (films et livres)
- Notation des œuvres par les utilisateurs
- Recommandations personnalisées calculées à partir de la similarité entre utilisateurs
- API REST documentée avec Swagger
- Lancement de l'ensemble du projet en une commande avec Docker

## Technologies

| Couche | Technologie |
|---|---|
| Backend | Java, Spring Boot, Spring Data JPA |
| Frontend | Angular |
| Base de données | MySQL |
| Conteneurisation | Docker, Docker Compose |
| Documentation API | Swagger (OpenAPI) |

## Comment fonctionne la recommandation

L'algorithme utilise le **filtrage collaboratif basé utilisateurs** :

1. On compare les notes d'un utilisateur à celles des autres utilisateurs pour mesurer leur similarité.
2. On repère les utilisateurs les plus proches de lui.
3. On recommande les œuvres bien notées par ces utilisateurs qu'il n'a pas encore vues.

## Structure du projet

```
film-recommender/
├── backend/             # API Spring Boot
├── frontend/            # Application Angular
├── docker-compose.yml   # Orchestration des 3 conteneurs
├── .env.example         # Modèle de configuration
└── README.md
```

Le modèle de données repose sur trois entités principales : **Utilisateur**, **Oeuvre** et **Note**.

## Lancer le projet

### Prérequis

- [Docker](https://www.docker.com/) et Docker Compose

### Avec Docker (recommandé)

```bash
# 1. Cloner le dépôt
git clone https://github.com/TON_UTILISATEUR/film-recommender.git
cd film-recommender

# 2. Créer le fichier de configuration
cp .env.example .env
# Puis modifier les valeurs dans .env (mot de passe MySQL, etc.)

# 3. Démarrer les 3 conteneurs (base de données, backend, frontend)
docker-compose up --build
```

Une fois démarré :

- Application Angular : http://localhost:4200
- API backend : http://localhost:8080
- Documentation Swagger : http://localhost:8080/swagger-ui/index.html

### Sans Docker (développement)

**Base de données** : créer une base MySQL vide, puis renseigner l'URL, l'utilisateur et le mot de passe dans `backend/src/main/resources/application.properties`.

**Backend**

```bash
cd backend
mvn spring-boot:run
```

**Frontend**

```bash
cd frontend
npm install
ng serve
```

## Captures d'écran

> Ajouter ici 2 ou 3 captures : liste des œuvres, notation, page de recommandations.

```
![Liste des oeuvres](reco-project/docs/liste.png)
![Liste des recommandations](reco-project/docs/recommandations.png)
```

## Pistes d'amélioration

- Données de test générées automatiquement au démarrage
- Gestion des utilisateurs dans l'interface (sélecteur et inscription)
- Autres algorithmes de recommandation (filtrage basé sur les œuvres)

## Auteure

**Laïla** — étudiante en informatique, Bamako (Mali)