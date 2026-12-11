import { onCall, HttpsError } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

initializeApp();
const db = getFirestore();

/**
 * Resolves a username without exposing a public username directory.
 * Deploy with App Check enforcement and Firebase Authentication rate protections.
 */
export const resolveUsername = onCall({ region: "europe-west1", enforceAppCheck: true }, async request => {
  const username = String(request.data?.username || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    throw new HttpsError("invalid-argument", "Identifiant invalide.");
  }
  const snap = await db.doc(`usernames/${username}`).get();
  if (!snap.exists || snap.data()?.active !== true || typeof snap.data()?.email !== "string") {
    // Same outward error for unknown or disabled usernames.
    throw new HttpsError("not-found", "Identifiant ou mot de passe incorrect.");
  }
  return { email: snap.data()!.email as string };
});

/** Admin-only account provisioning. Create Auth user, profile and private username index. */
export const createMember = onCall({ region: "europe-west1", enforceAppCheck: true }, async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Connexion requise.");
  const caller = await db.doc(`users/${request.auth.uid}`).get();
  if (!caller.exists || caller.data()?.active !== true || caller.data()?.role !== "admin") {
    throw new HttpsError("permission-denied", "Réservé aux administrateurs.");
  }
  const { email, password, username, displayName, role, permissions } = request.data || {};
  if (typeof email !== "string" || typeof password !== "string" || password.length < 12 ||
      typeof username !== "string" || !/^[a-z0-9._-]{3,32}$/.test(username.toLowerCase()) ||
      typeof displayName !== "string") {
    throw new HttpsError("invalid-argument", "Informations de compte invalides. Mot de passe de 12 caractères minimum.");
  }
  const key = username.toLowerCase();
  const usernameRef = db.doc(`usernames/${key}`);
  if ((await usernameRef.get()).exists) throw new HttpsError("already-exists", "Cet identifiant est déjà utilisé.");
  const user = await getAuth().createUser({ email, password, displayName, disabled: false });
  const batch = db.batch();
  batch.set(db.doc(`users/${user.uid}`), {
    uid: user.uid, username: key, email, displayName, role: role || "collaborator",
    active: true, permissions: permissions || {}, createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  batch.set(usernameRef, { uid: user.uid, email, active: true, createdAt: FieldValue.serverTimestamp() });
  await batch.commit();
  return { uid: user.uid };
});
