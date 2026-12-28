import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from "firebase/firestore";
import { firebase } from "./firebase";

export type Progress = {
  status: "started" | "solved";
  code: string;
  updatedAt: Timestamp;
};

export const MAX_CODE_LENGTH = 20_000;

const path = (uid: string) => ["users", uid, "progress"] as const;

/** Everything this learner has opened, most recent first. */
export async function loadAllProgress(uid: string) {
  const snapshot = await getDocs(collection(firebase().db, ...path(uid)));
  return snapshot.docs
    .map((d) => ({ id: d.id, ...(d.data() as Progress) }))
    .sort((a, b) => b.updatedAt.toMillis() - a.updatedAt.toMillis());
}

export async function loadProgress(uid: string, questionId: string) {
  const snapshot = await getDoc(doc(firebase().db, ...path(uid), questionId));
  return snapshot.exists() ? (snapshot.data() as Progress) : null;
}

export function saveProgress(uid: string, questionId: string, data: Omit<Progress, "updatedAt">) {
  return setDoc(doc(firebase().db, ...path(uid), questionId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}
