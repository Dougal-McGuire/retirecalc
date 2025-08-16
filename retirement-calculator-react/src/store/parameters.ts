import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface MonthlyExpenses {
  health: number;
  food: number;
  entertainment: number;
  shopping: number;
  utilities: number;
}

interface AnnualExpenses {
  vacations: number;
  repairs: number;
  carMaintenance: number;
}

interface Scenario {
  name: string;
  parameters: Omit<ParametersState, "scenarios" | "saveScenario" | "loadScenario" | "deleteScenario">;
}

interface ParametersState {
  // Fixed Parameters
  currentAge: number;
  legalRetirementAge: number;
  fixedMonthlyPension: number;
  currentAssets: number;
  capitalGainsTaxRate: number;
  annualSavings: number;

  // Variable Parameters
  intendedRetirementAge: number;
  averageROI: number;
  averageInflation: number;

  // Volatility Parameters
  ROI_volatility: number;
  inflation_volatility: number;

  // Expenses
  monthlyExpenses: MonthlyExpenses;
  annualExpenses: AnnualExpenses;

  // Simulation Control
  simulationRuns: number;
  simulationEndAge: number;

  // Scenarios
  scenarios: Scenario[];

  // Actions
  setValue: <K extends keyof Omit<ParametersState, "monthlyExpenses" | "annualExpenses" | "setValue" | "setMonthlyExpense" | "setAnnualExpense" | "scenarios" | "saveScenario" | "loadScenario" | "deleteScenario">>(key: K, value: ParametersState[K]) => void;
  setMonthlyExpense: <K extends keyof MonthlyExpenses>(key: K, value: number) => void;
  setAnnualExpense: <K extends keyof AnnualExpenses>(key: K, value: number) => void;
  saveScenario: (name: string) => void;
  loadScenario: (name: string) => void;
  deleteScenario: (name: string) => void;
}

export const useParametersStore = create<ParametersState>()(
  persist(
    (set, get) => ({
      // Default values from the prototype
      currentAge: 54,
      legalRetirementAge: 67,
      fixedMonthlyPension: 5000,
      currentAssets: 600000,
      capitalGainsTaxRate: 26.25,
      annualSavings: 18000,
      intendedRetirementAge: 60,
      averageROI: 12,
      averageInflation: 2.5,
      ROI_volatility: 0.15,
      inflation_volatility: 0.01,
      monthlyExpenses: {
        health: 1500,
        food: 1500,
        entertainment: 500,
        shopping: 500,
        utilities: 500,
      },
      annualExpenses: {
        vacations: 12000,
        repairs: 3000,
        carMaintenance: 3000,
      },
      simulationRuns: 10000,
      simulationEndAge: 90,
      scenarios: [],

      // Generic action to set a top-level value
      setValue: (key, value) => set({ [key]: value } as Pick<ParametersState, keyof ParametersState>),

      // Action to set a value in monthlyExpenses
      setMonthlyExpense: (key, value) =>
        set((state) => ({
          monthlyExpenses: { ...state.monthlyExpenses, [key]: value },
        })),

      // Action to set a value in annualExpenses
      setAnnualExpense: (key, value) =>
        set((state) => ({
          annualExpenses: { ...state.annualExpenses, [key]: value },
        })),

      saveScenario: (name) => {
        const { scenarios, ...parameters } = get();
        const newScenario = { name, parameters };
        set({ scenarios: [...scenarios, newScenario] });
      },

      loadScenario: (name) => {
        const { scenarios } = get();
        const scenario = scenarios.find((s) => s.name === name);
        if (scenario) {
          set(scenario.parameters);
        }
      },

      deleteScenario: (name) => {
        const { scenarios } = get();
        set({ scenarios: scenarios.filter((s) => s.name !== name) });
      },
    }),
    {
      name: "retirement-parameters-storage", // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // (optional) by default, `localStorage` is used
    }
  )
);
