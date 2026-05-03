import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getGates, reportGateStatus, Gate, GateStatus } from "@/lib/gates";
import { onSnapshot, collection } from "firebase/firestore";
import { db, GATES_COLLECTION } from "@/lib/firebase";
import { useEffect } from "react";

export function useGates() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['gates'],
    queryFn: getGates,
  });

  // Listen for real-time updates
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, GATES_COLLECTION), (snapshot) => {
      const gates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Gate));
      queryClient.setQueryData(['gates'], gates);
    });

    return () => unsubscribe();
  }, [queryClient]);

  return query;
}

export function useReportStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ gateId, status }: { gateId: string; status: GateStatus }) => 
      reportGateStatus(gateId, status),
    onMutate: async ({ gateId, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['gates'] });

      // Snapshot the previous value
      const previousGates = queryClient.getQueryData<Gate[]>(['gates']);

      // Optimistically update to the new value
      if (previousGates) {
        queryClient.setQueryData<Gate[]>(['gates'], 
          previousGates.map(gate => 
            gate.id === gateId ? { ...gate, status, updatedBy: 'user' } : gate
          )
        );
      }

      return { previousGates };
    },
    onError: (err, variables, context) => {
      if (context?.previousGates) {
        queryClient.setQueryData(['gates'], context.previousGates);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['gates'] });
    },
  });
}
