/// <reference lib="webworker" />

// Import the state type from the store
import { type ParametersState } from "@/store/parameters";

// --- Simulation Logic from Prototype ---

// Generates a normally distributed random number using the Box-Muller transform.
function randomNormal(mean: number, std: number): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v) * std + mean;
}

// A single simulation run result
interface SimulationRun {
  assets: number[];
  spendings: number[];
}

// The overall result of the Monte Carlo simulation
interface SimulationResult {
  ages: number[];
  simulations: SimulationRun[];
  successProbability: number;
}

// Run the Monte Carlo simulation (accumulation and distribution phases)
function runSimulation(params: ParametersState): SimulationResult {
  const ages: number[] = [];
  for (let age = params.currentAge; age <= params.simulationEndAge; age++) {
    ages.push(age);
  }

  const simulations: SimulationRun[] = [];
  let successCount = 0;

  for (let i = 0; i < params.simulationRuns; i++) {
    const assets: number[] = [];
    const spendings: number[] = [];
    let asset = params.currentAssets;
    let failed = false;

    // Accumulation phase
    for (let age = params.currentAge; age < params.intendedRetirementAge; age++) {
      const r = randomNormal(params.averageROI / 100, params.ROI_volatility);
      const effectiveR = r > 0 ? r * (1 - params.capitalGainsTaxRate / 100) : r;
      asset = asset * (1 + effectiveR) + params.annualSavings;
      assets.push(asset);
      spendings.push(0);
    }

    // Distribution phase
    const baseMonthlyExpenses = Object.values(params.monthlyExpenses).reduce((a, b) => a + b, 0);
    const baseAnnualExpenses = Object.values(params.annualExpenses).reduce((a, b) => a + b, 0);
    let annualExpense = baseMonthlyExpenses * 12 + baseAnnualExpenses;

    for (let age = params.intendedRetirementAge; age <= params.simulationEndAge; age++) {
      const income = (age >= params.legalRetirementAge) ? params.fixedMonthlyPension * 12 : 0;
      const r = randomNormal(params.averageROI / 100, params.ROI_volatility);
      const effectiveR = r > 0 ? r * (1 - params.capitalGainsTaxRate / 100) : r;
      asset = asset * (1 + effectiveR) + income - annualExpense;
      assets.push(asset);
      spendings.push(annualExpense / 12);

      const inflationRate = randomNormal(params.averageInflation / 100, params.inflation_volatility);
      annualExpense = annualExpense * (1 + inflationRate);

      if (asset < 0 && !failed) {
        failed = true;
      }
    }

    if (!failed) successCount++;
    simulations.push({ assets, spendings });
  }

  return {
    ages,
    simulations,
    successProbability: successCount / params.simulationRuns,
  };
}

interface Percentiles {
    median: (number | null)[];
    p10: (number | null)[];
    p90: (number | null)[];
}

// Calculate percentiles (10th, median, 90th) for a given property
function calculatePercentilesForProperty(simulationResults: SimulationResult, propName: keyof SimulationRun): Percentiles {
  const numYears = simulationResults.ages.length;
  const median: (number | null)[] = [];
  const p10: (number | null)[] = [];
  const p90: (number | null)[] = [];

  for (let j = 0; j < numYears; j++) {
    const values = simulationResults.simulations
      .map(run => run[propName][j])
      .filter((v): v is number => v !== null && v !== undefined);

    if (values.length === 0) {
      median.push(null);
      p10.push(null);
      p90.push(null);
      continue;
    }

    values.sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    const medVal = (values.length % 2 !== 0) ? values[mid] : (values[mid - 1] + values[mid]) / 2;
    median.push(medVal);
    p10.push(values[Math.floor(0.1 * values.length)]);
    p90.push(values[Math.floor(0.9 * values.length)]);
  }
  return { median, p10, p90 };
}


// --- Web Worker Event Listener ---

self.addEventListener("message", (e: MessageEvent<ParametersState>) => {
  const params = e.data;
  const result = runSimulation(params);

  const assetPercentiles = calculatePercentilesForProperty(result, "assets");
  const spendingPercentiles = calculatePercentilesForProperty(result, "spendings");

  // Post the final results back to the main thread
  self.postMessage({
    ...result,
    assetPercentiles,
    spendingPercentiles,
  });
});
