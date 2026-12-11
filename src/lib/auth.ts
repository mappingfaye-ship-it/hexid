import { signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, functions } from "./firebase";

export type MemberProfile = {
  uid: string; displayName: string; username: string; role: string;
  active: boolean; permissions: Record<string, boolean>; photoURL?: string;
};

export async function login(identifier: string, password: string): Promise<User> {
  const value = identifier.trim().toLowerCase();
  let email = value;
  if (!value.includes("@")) {
    const lookup = httpsCallable<{ username: string }, { email: string }>(functions, "resolveUsername");
    const result = await lookup({ username: value });
    email = result.data.email;
  }
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await getDoc(doc(db, "users", credential.user.uid));
  if (!profile.exists() || profile.data().active !== true) {
    await signOut(auth);
    throw new Error("Ce compte n'est pas activé. Contacte un administrateur.");
  }
  return credential.user;
}
export async function getProfile(uid: string): Promise<MemberProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? ({ uid, ...snap.data() } as MemberProfile) : null;
}
