# HEXID MAPPING — Espace de gestion

Application web React + TypeScript + Vite connectée à Firebase.

## État de cette livraison

Cette version fournit une base applicative réelle :
- Connexion Firebase Authentication par e-mail ou identifiant (résolution username via Cloud Function).
- Profil utilisateur Firestore et contrôle des accès dans les règles.
- Tableau de bord alimenté par Firestore.
- Modules CRUD de base : projets, demandes, clients, matériel, calendrier/événements, tâches, documents (métadonnées), finances, équipe, mouvements.
- Architecture Firebase Hosting, Firestore, Storage et Cloud Functions.
- Interface responsive et identité graphique HEXID.

**Fonctionnalités non finalisées dans cette version :** chat temps réel complet (salons/groupes/MP), synchronisation Google Calendar, dépôt/prévisualisation documentaire complet, PDF de sortie/retour, notifications push, audit avancé, gestion complète des rôles et écrans d'administration. Les rubriques correspondantes sont signalées dans l'interface ou restent des bases de données CRUD. Ne pas considérer ces fonctions comme opérationnelles.

## Prérequis

- Node.js 20+
- npm
- Un projet Firebase avec Authentication (E-mail/Mot de passe), Firestore, Storage, Functions et Hosting activés.
- Firebase CLI : `npm install -g firebase-tools`

## Installation

1. Décompresser le ZIP.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner les variables Firebase. La configuration Web Firebase n'est pas une clé privée ; les règles et les restrictions de clé restent indispensables.
4. Installer les dépendances :
   ```bash
   npm install
   ```
5. Lancer en local :
   ```bash
   npm run dev
   ```

## Premier administrateur

La création de comptes par `createMember` est réservée à un utilisateur dont le document `users/{uid}` possède `role: "admin"` et `active: true`. Pour initialiser le tout premier administrateur, crée le compte dans Firebase Authentication, puis ajoute manuellement son document `users/{UID}` dans Firestore depuis la console Firebase avec :
```json
{
  "uid": "UID_AUTH_FIREBASE",
  "username": "identifiant.admin",
  "email": "adresse@example.com",
  "displayName": "Administrateur",
  "role": "admin",
  "active": true,
  "permissions": {}
}
```
Ajoute aussi `usernames/identifiant.admin` avec `uid`, `email`, `active: true`. Fais cette initialisation uniquement depuis la console d'administration Firebase. Ne communique jamais de mot de passe dans Firestore.

## Déploiement Firebase

```bash
firebase login
firebase use hexid-a7c24
cd functions && npm install && npm run build && cd ..
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
npm install
npm run build
firebase deploy --only hosting
```

Active App Check pour l'application Web avant d'utiliser les fonctions avec `enforceAppCheck: true`. Configure les domaines autorisés dans Authentication. Vérifie les restrictions de la clé API dans Google Cloud Console et configure les quotas.

## Sécurité et limites à connaître

- Les règles Firestore refusent tout accès non explicitement autorisé.
- Les documents utilisateurs ne sont pas modifiables par les clients sur les champs de rôle, d'e-mail ou de permissions.
- La correspondance username/e-mail est stockée dans une collection interdite au client et lue par une fonction serveur.
- Les rôles/permissions doivent être configurés dans le document utilisateur par un administrateur via une opération serveur/console.
- Les requêtes Firestore doivent respecter les règles : les règles ne filtrent pas automatiquement les résultats.
- Teste les règles avec Firebase Emulator Suite avant la mise en production.
- La configuration Firebase du navigateur est publique par nature ; elle ne protège pas la base. La sécurité vient des règles, App Check, Authentication et des contrôles serveur.

## Structure

- `src/lib` : initialisation Firebase, authentification et accès aux données.
- `src/components` : navigation et structure de l'application.
- `src/pages` : connexion, tableau de bord et modules.
- `functions/src` : fonctions serveur de résolution username et création de membre.
- `firestore.rules`, `storage.rules`, `firestore.indexes.json` : sécurité et index.
