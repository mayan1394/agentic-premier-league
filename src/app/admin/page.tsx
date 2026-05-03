"use client";

import { useGates } from "@/hooks/useGates";
import { adminUpdateGateStatus, Gate, GateStatus } from "@/lib/gates";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { useState, useEffect } from "react";

export default function AdminPage() {
  const { data: gates, isLoading } = useGates();
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setError("");
    } catch (err: any) {
      setError("Login failed. Check credentials.");
    }
  };

  const handleUpdate = async (gateId: string, status: GateStatus) => {
    try {
      await adminUpdateGateStatus(gateId, status);
    } catch (err) {
      alert("Failed to update status. Check permissions.");
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 border rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-6">Organizer Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded dark:bg-zinc-800"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded dark:bg-zinc-800"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded font-bold">
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-red-600">Admin: Gate Control</h1>
        <button 
          onClick={() => signOut(auth)}
          className="text-sm text-gray-500 hover:underline"
        >
          Logout
        </button>
      </header>

      <div className="grid gap-6">
        {gates?.map((gate) => (
          <div key={gate.id} className="p-6 border rounded-lg shadow-sm bg-white dark:bg-zinc-900">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-bold">{gate.name}</h3>
                <p className="text-sm text-gray-500">Current: {gate.status}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Last updated by: {gate.updatedBy}</p>
              </div>
            </div>

            <div className="flex gap-2">
              {(['Open', 'Busy', 'Crowded', 'Closed'] as GateStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => handleUpdate(gate.id, status)}
                  className={`flex-1 py-2 px-4 rounded text-sm font-bold transition-all ${
                    gate.status === status 
                      ? 'ring-2 ring-offset-2 ring-blue-500 shadow-md' 
                      : 'opacity-50 hover:opacity-100'
                  } ${
                    status === 'Open' ? 'bg-green-500 text-white' :
                    status === 'Busy' ? 'bg-yellow-500 text-white' :
                    status === 'Crowded' ? 'bg-red-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
