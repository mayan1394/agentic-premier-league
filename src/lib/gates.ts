import { collection, query, getDocs, doc, updateDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type GateStatus = 'Open' | 'Busy' | 'Crowded' | 'Closed';

export interface Gate {
  id: string;
  name: string;
  status: GateStatus;
  lat: number;
  lng: number;
  lastUpdated: any;
  updatedBy: 'admin' | 'user';
}

export interface GateReport {
  gateId: string;
  status: GateStatus;
  timestamp: any;
}

export const GATES_COLLECTION = 'gates';

export async function getGates(): Promise<Gate[]> {
  const q = query(collection(db, GATES_COLLECTION));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Gate));
}

export async function reportGateStatus(gateId: string, status: GateStatus) {
  const gateRef = doc(db, GATES_COLLECTION, gateId);
  await updateDoc(gateRef, {
    status,
    lastUpdated: serverTimestamp(),
    updatedBy: 'user'
  });
}

export async function adminUpdateGateStatus(gateId: string, status: GateStatus) {
  const gateRef = doc(db, GATES_COLLECTION, gateId);
  await updateDoc(gateRef, {
    status,
    lastUpdated: serverTimestamp(),
    updatedBy: 'admin'
  });
}
