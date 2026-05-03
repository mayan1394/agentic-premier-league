"use client";

import { useGates } from "@/hooks/useGates";
import { StadiumMap } from "@/components/StadiumMap";
import { GateReporting } from "@/components/GateReporting";
import { useState } from "react";
import { Gate } from "@/lib/gates";

export default function Home() {
  const { data: gates, isLoading, isFetching } = useGates();
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl font-semibold animate-pulse">Initializing Stadium View...</p>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Stadium Gate Advisory</h1>
          <p className="text-gray-600 dark:text-gray-400">Real-time gate crowd information</p>
        </div>
        {isFetching && (
          <div className="flex items-center space-x-2 text-blue-600 animate-pulse">
            <span className="h-2 w-2 bg-blue-600 rounded-full"></span>
            <span className="text-sm font-medium">Syncing...</span>
          </div>
        )}
      </header>

      <div className="space-y-8">
        <section className="relative">
          <StadiumMap 
            gates={gates || []} 
            onGateSelect={setSelectedGate} 
          />
          {selectedGate && (
            <div className="absolute top-4 right-4 z-10 w-72">
              <GateReporting 
                gate={selectedGate} 
                onClose={() => setSelectedGate(null)} 
              />
            </div>
          )}
        </section>

        <section className="grid md:grid-cols-2 gap-4">
          {gates?.map((gate) => (
            <div 
              key={gate.id} 
              className={`p-4 border rounded-lg flex justify-between items-center cursor-pointer hover:border-blue-500 transition-colors ${
                selectedGate?.id === gate.id ? 'border-blue-500 bg-blue-50' : ''
              }`}
              onClick={() => setSelectedGate(gate)}
            >
              <div>
                <h3 className="font-bold">{gate.name}</h3>
                <p className="text-xs text-gray-500">
                  Last update: {gate.lastUpdated?.toDate ? gate.lastUpdated.toDate().toLocaleTimeString() : 'Recent'}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                gate.status === 'Open' ? 'bg-green-100 text-green-700' :
                gate.status === 'Busy' ? 'bg-yellow-100 text-yellow-700' :
                gate.status === 'Crowded' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {gate.status}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
