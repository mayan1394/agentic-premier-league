"use client";

import { db } from "@/lib/firebase";
import { collection, doc, setDoc } from "firebase/firestore";
import { useState } from "react";

const INITIAL_GATES = [
  { id: 'gate-a', name: 'Gate A (North)', status: 'Open', lat: 51.5565, lng: -0.1085, updatedBy: 'admin' },
  { id: 'gate-b', name: 'Gate B (East)', status: 'Open', lat: 51.5560, lng: -0.1070, updatedBy: 'admin' },
  { id: 'gate-c', name: 'Gate C (South)', status: 'Busy', lat: 51.5550, lng: -0.1080, updatedBy: 'admin' },
  { id: 'gate-d', name: 'Gate D (West)', status: 'Crowded', lat: 51.5555, lng: -0.1100, updatedBy: 'admin' },
];

export default function SeedPage() {
  const [status, setStatus] = useState("");

  const seedData = async () => {
    setStatus("Seeding...");
    try {
      for (const gate of INITIAL_GATES) {
        await setDoc(doc(db, "gates", gate.id), {
          ...gate,
          lastUpdated: new Date()
        });
      }
      setStatus("Success! Gates seeded.");
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Database Seeder</h1>
      <p className="mb-4">Use this to initialize the Firestore collection with 4 gates.</p>
      <button 
        onClick={seedData}
        className="px-4 py-2 bg-green-600 text-white rounded"
      >
        Seed Gates
      </button>
      {status && <p className="mt-4 font-mono">{status}</p>}
    </div>
  );
}
