# Inventaire du matériel de travaux

Next.js (App Router) + TypeScript · Clerk (connexion) · Appwrite (base de données) · Export Excel (exceljs).

## 1. Appwrite
1. Créez un projet, puis une **Database** et une **Collection** (ex. `materiels`).
2. Ajoutez ces attributs (onglet *Attributes*) :

| Clé | Type | Taille | Requis |
|---|---|---|---|
| nom | String | 255 | oui |
| categorie | String | 100 | non |
| reference | String | 100 | non |
| quantite | Integer | min 0 | oui |
| etat | String | 30 | oui |
| localisation | String | 255 | non |
| dateAcquisition | String | 20 | non |
| valeur | Float | min 0 | non |
| observations | String | 1000 | non |

3. Laissez les **permissions de la collection vides** : seul le serveur (clé API) y accède.
4. *Overview → API keys* : créez une clé avec les scopes `databases.read` et `databases.write` (+ `collections.read`, `documents.read`, `documents.write`).

## 2. Clerk
Créez une application sur dashboard.clerk.com, activez la méthode de connexion voulue (email, Google…) et copiez les clés.
Pour limiter l'accès à vos agents, désactivez les inscriptions publiques (*Restrictions*) et invitez les utilisateurs depuis le tableau de bord.

## 3. Lancer
```bash
cp .env.example .env.local   # puis remplissez les valeurs
npm install
npm run dev
```

## 4. Déployer sur Vercel
Importez le dépôt, ajoutez les mêmes variables d'environnement, déployez.

## Export Excel
Le bouton « Exporter en Excel » appelle `/api/export`. Le serveur lit tous les documents Appwrite (pagination par 100) et génère un `.xlsx` avec une colonne « Valeur totale » calculée par formule.
