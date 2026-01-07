# 📄 PRD : DB-Flow Studio (v1.0)

**Objectif :** Une application desktop open source permettant de visualiser, parcourir et modifier des bases de données locales (SQLite) via une interface nodale et des outils de gestion de données modernes.

---

## 1. Stack Technique

* **Framework Desktop :** Electron (Main process pour le système de fichiers, Renderer pour l'UI).
* **UI Library :** React + shadcn/ui (Radix UI) + Tailwind CSS.
* **Graph Engine :** React Flow (pour le schéma ERD).
* **Data Handling :** TanStack Table (pour les DataTables shadcn).
* **Database Engine :** `better-sqlite3` ou `sql.js`.

---

## 2. Architecture de l'Interface (Navigation)

L'application utilise une **Sidebar latérale rétractable** (style shadcn `AppSidebar`) avec les sections suivantes :

| Menu | Fonctionnalité | Statut |
| --- | --- | --- |
| **Dashboard** | Dropzone pour charger un fichier `.db` ou `.sqlite`. | V1 |
| **Schema Visualizer** | Vue interactive avec React Flow (ERD). | V1 |
| **Data Explorer** | Visualisation des données via DataTable. | V1 |
| **Schema Editor** | Interface pour ALTÉRER les tables/champs. | V1 |
| **Remote DB** | Connexion PostgreSQL / MySQL / MariaDB. | **Bientôt** |
| **SQL Console** | Éditeur de requêtes SQL brutes. | **Bientôt** |
| **Settings** | Thèmes, Dark Mode, Raccourcis CMD+K. | V1 |

---

## 3. Spécifications Fonctionnelles

### A. Page : Visualiseur de Schéma (React Flow)

* **Custom Nodes :** Chaque table est un nœud personnalisé.
* *Header* : Nom de la table.
* *Body* : Liste des colonnes avec icônes (Clé primaire 🔑, Type de donnée).
* *Handles* : Points de connexion pour les relations (Foreign Keys).


* **Interactions :** Drag & drop des tables, zoom, mini-map, et export du diagramme en image.

### B. Page : Explorateur de Données (DataTable)

* **Affichage :** Sélection d'une table via un menu déroulant puis affichage des lignes.
* **Fonctions :** Filtrage par colonne, tri, pagination.
* **Action :** Un bouton "Édition Rapide" sur chaque ligne pour ouvrir une *Sheet* (volet latéral) et modifier les valeurs.

### C. Page : Alter Database (Structure)

* **Interface :** Formulaire permettant de modifier une table existante.
* **Actions supportées :** * Renommer une colonne.
* Changer le type (ex: `INT` -> `TEXT`).
* Ajouter/Supprimer une colonne.


* **Sécurité :** Génération d'un script de migration avant application pour éviter la perte de données.

---

## 4. Expérience Utilisateur (UX) & Design

### Système de Thème & Personnalisation

* **Mode Sombre/Clair :** Support natif via `next-themes` ou équivalent.
* **Couleur d'accentuation :** Sélecteur dans les réglages pour changer la couleur primaire (le "Contraste").

### Commandes & Raccourcis

* **Barre de commande (CMD+K) :** Palette de recherche globale pour naviguer entre les pages ou chercher une table précise.
* **Context Menu (Click droit) :** Menu personnalisé sur les tables dans le Flow pour "Voir les données" ou "Modifier la structure".
* **Option de désactivation :** Toggle dans les *Settings* pour activer/désactiver le CMD+K et le menu contextuel personnalisé (pour revenir au comportement natif si besoin).

---

## 5. Roadmap & Évolutivité ("Bientôt")

* [ ] **Multi-Format :** Support de PostgreSQL, MySQL via tunnels SSH (Bientôt).
* [ ] **AI Assistant :** Génération de requêtes SQL via langage naturel dans la barre de recherche (Bientôt).
* [ ] **Auto-Documentation :** Génération d'un fichier Markdown documentant tout le schéma (Bientôt).
* [ ] **Export Prisma/TypeORM :** Génération de code de modèles à partir du visuel (Bientôt).

---

## 6. Structure de Fichiers suggérée (Electron)

```text
/src
  /main (Processus Electron)
    - database-manager.ts (Logiciel SQL local)
  /renderer (React)
    /components
      /sidebar
      /flow (Custom Nodes, Edges)
      /tables (DataTable logic)
      /ui (Composants shadcn)
    /pages
      - Dashboard.tsx
      - SchemaView.tsx
      - DataView.tsx
      - AlterView.tsx
    /hooks (useDatabase, useSettings)

```

