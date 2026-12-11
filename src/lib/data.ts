import { addDoc, collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "./firebase";

export async function listRecords(collectionName: string, max = 100) {
  const q = query(collection(db, collectionName), orderBy("updatedAt", "desc"), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Array<Record<string, any>>;
}
export async function createRecord(collectionName: string, data: Record<string, any>) {
  return addDoc(collection(db, collectionName), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
export async function updateRecord(collectionName: string, id: string, data: Record<string, any>) {
  return updateDoc(doc(db, collectionName, id), { ...data, updatedAt: serverTimestamp() });
}
export async function removeRecord(collectionName: string, id: string) {
  return deleteDoc(doc(db, collectionName, id));
}
export async function countRecords(collectionName: string) {
  const snap = await getDocs(query(collection(db, collectionName), limit(500)));
  return snap.size;
}
