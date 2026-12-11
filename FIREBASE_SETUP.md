# Configuration Firebase — HEXID MAPPING

## Services à activer
1. Authentication > Fournisseurs > E-mail/Mot de passe (déjà activé selon le cahier des charges).
2. Firestore Database.
3. Storage.
4. Functions (plan Blaze requis pour le déploiement des fonctions selon les conditions Firebase).
5. App Check pour l'application Web.

## Collections
- `users/{uid}` : uid, username, email, displayName, role, active, permissions (map booléenne), photoURL, phone, createdAt, updatedAt.
- `usernames/{username}` : uid, email, active. Accès client interdit ; lecture serveur uniquement.
- `projects/{id}` : name, reference, description, status, clientName, eventDate, createdAt, updatedAt.
- `requests/{id}` : name, email, phone, serviceType, description, desiredDate, createdAt, updatedAt.
- `clients/{id}` : name, contact, email, phone, address, notes, createdAt, updatedAt.
- `equipment/{id}` : name, reference, category, quantity, owner, condition, createdAt, updatedAt.
- `events/{id}` : title, startAt, endAt, location, projectName, createdAt, updatedAt.
- `tasks/{id}` : title, description, status, dueDate, priority, assignedTo (array uid), createdAt, updatedAt.
- `documents/{id}` : name, category, projectId, storagePath, notes, createdAt, updatedAt.
- `transactions/{id}` : label, type, amount, projectId, date, createdAt, updatedAt.
- `providers/{id}` : name, role, email, phone, type, createdAt, updatedAt.
- `equipment_movements/{id}` : projectName, responsible, date, notes, items, unloaded, reloaded, createdAt, updatedAt.
- `conversations/{id}` : title, memberIds (array uid), type, createdAt, updatedAt ; sous-collection `messages/{messageId}`.
- `notifications/{id}` : userId, title, body, read, createdAt.
- `activity_logs/{id}` : actorUid, action, entity, entityId, createdAt.

## Permissions de départ
Exemple de map à placer dans `users/{uid}.permissions` pour un responsable :
```json
{
  "projects.read": true, "projects.create": true, "projects.update": true,
  "clients.read": true, "clients.create": true, "clients.update": true,
  "requests.read": true, "requests.update": true,
  "equipment.read": true, "equipment.create": true, "equipment.update": true,
  "calendar.read": true, "calendar.create": true, "calendar.update": true,
  "tasks.read": true, "tasks.create": true, "tasks.update": true,
  "documents.read": true, "documents.create": true,
  "team.read": true, "finance.read": false
}
```
Les clés `*.delete` et `finance.*` doivent être accordées uniquement selon le besoin. Le rôle `admin` a accès aux permissions gérées dans les règles.
