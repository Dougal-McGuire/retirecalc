import { useState, useEffect, useRef } from "react";
import { useParametersStore } from "@/store/parameters";
import type { ParametersState } from "@/store/parameters";

// Define the structure of the simulation results we expect from the worker
export interface SimulationFullResult {
  ages: number[];
  successProbability: number;
  assetPercentiles: {
    median: (number | null)[];
    p10: (number | null)[];
    p90: (number | null)[];
  };
  spendingPercentiles: {
    median: (number | null)[];
    p10: (number | null)[];
    p90: (number | null)[];
  };
}

export const useSimulationWorker = () => {
  const [results, setResults] = useState<SimulationFullResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  // Get all parameters from the zustand store
  const parameters = useParametersStore(state => state);

  useEffect(() => {
    // Create the worker instance
    workerRef.current = new Worker(new URL("@/workers/simulation.worker.ts", import.meta.url), {
      type: "module",
    });

    // Handle messages from the worker
    workerRef.current.onmessage = (e: MessageEvent<SimulationFullResult>) => {
      setResults(e.data);
      setIsLoading(false);
    };

    // Handle errors from the worker
    workerRef.current.onerror = (e) => {
      setError(e.message);
      setIsLoading(false);
    };

    // Terminate the worker on component unmount
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const runSimulation = () => {
    if (workerRef.current) {
      setIsLoading(true);
      setError(null);
      // We need to pass a plain object to the worker, not the zustand proxy
      // The `...` spread already creates a plain object from the state
      workerRef.current.postMessage(parameters);
    }
  };

  return { results, isLoading, error, runSimulation };
};
