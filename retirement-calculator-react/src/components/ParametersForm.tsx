import { useParametersStore } from "@/store/parameters";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const ParameterInput = ({
  label,
  value,
  onValueChange,
  unit,
  step = 1,
  min,
  max,
}: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
}) => (
  <div className="grid grid-cols-2 items-center gap-4">
    <Label>{label}</Label>
    <div className="flex items-center gap-2">
      <Input
        type="number"
        value={value}
        onChange={(e) => onValueChange(parseFloat(e.target.value) || 0)}
        step={step}
        min={min}
        max={max}
        className="w-full"
      />
      {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
    </div>
  </div>
);

const ParameterSlider = ({
  label,
  value,
  onValueChange,
  unit,
  min,
  max,
  step,
}: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  unit?: string;
  min: number;
  max: number;
  step: number;
}) => (
  <div className="grid grid-cols-2 items-center gap-4">
    <Label>{label}</Label>
    <div className="flex items-center gap-2">
      <Slider
        value={[value]}
        onValueChange={([val]) => onValueChange(val)}
        min={min}
        max={max}
        step={step}
        className="w-full"
      />
      <span className="text-sm font-medium w-16 text-right">
        {value}
        {unit}
      </span>
    </div>
  </div>
);

const FixedParameters = () => {
  const { t } = useTranslation();
  const {
    currentAge,
    legalRetirementAge,
    fixedMonthlyPension,
    currentAssets,
    capitalGainsTaxRate,
    annualSavings,
    setValue,
  } = useParametersStore();

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">{t("section_fixed")}</h3>
      <ParameterInput label={t("label_currentAge")} value={currentAge} onValueChange={(v) => setValue("currentAge", v)} />
      <ParameterInput label={t("label_legalRetirementAge")} value={legalRetirementAge} onValueChange={(v) => setValue("legalRetirementAge", v)} />
      <ParameterInput label={t("label_fixedMonthlyPension")} value={fixedMonthlyPension} onValueChange={(v) => setValue("fixedMonthlyPension", v)} unit="€" />
      <ParameterInput label={t("label_currentAssets")} value={currentAssets} onValueChange={(v) => setValue("currentAssets", v)} unit="€" />
      <ParameterInput label={t("label_capitalGainsTaxRate")} value={capitalGainsTaxRate} onValueChange={(v) => setValue("capitalGainsTaxRate", v)} unit="%" step={0.1} />
      <ParameterInput label={t("label_annualSavings")} value={annualSavings} onValueChange={(v) => setValue("annualSavings", v)} unit="€" />
    </div>
  );
};

const VariableParameters = () => {
    const { t } = useTranslation();
    const { intendedRetirementAge, averageROI, averageInflation, setValue } = useParametersStore();

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">{t("section_variable")}</h3>
            <ParameterSlider label={t("label_retirementAge")} value={intendedRetirementAge} onValueChange={(v) => setValue("intendedRetirementAge", v)} min={55} max={70} step={1} />
            <ParameterSlider label={t("label_averageROI")} value={averageROI} onValueChange={(v) => setValue("averageROI", v)} min={1} max={15} step={0.5} unit="%" />
            <ParameterSlider label={t("label_averageInflation")} value={averageInflation} onValueChange={(v) => setValue("averageInflation", v)} min={1} max={5} step={0.1} unit="%" />
        </div>
    );
};

const VolatilityParameters = () => {
    const { t } = useTranslation();
    const { ROI_volatility, inflation_volatility, setValue } = useParametersStore();

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">{t("section_volatility")}</h3>
            <ParameterInput label={t("label_ROI_volatility")} value={ROI_volatility} onValueChange={(v) => setValue("ROI_volatility", v)} step={0.001} />
            <ParameterInput label={t("label_inflation_volatility")} value={inflation_volatility} onValueChange={(v) => setValue("inflation_volatility", v)} step={0.001} />
        </div>
    );
};

const ExpenseParameters = () => {
    const { t } = useTranslation();
    const { monthlyExpenses, annualExpenses, setMonthlyExpense, setAnnualExpense } = useParametersStore();

    const expenseLabels = {
        health: "label_expenseHealth",
        food: "label_expenseFood",
        entertainment: "label_expenseEntertainment",
        shopping: "label_expenseShopping",
        utilities: "label_expenseUtilities",
        vacations: "label_expenseVacations",
        repairs: "label_expenseRepairs",
        carMaintenance: "label_expenseCarMaintenance",
    };

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">{t("section_monthlyExpenses")}</h3>
            {Object.entries(monthlyExpenses).map(([key, value]) => (
                <ParameterInput key={key} label={t(expenseLabels[key as keyof typeof expenseLabels])} value={value} onValueChange={(v) => setMonthlyExpense(key as keyof typeof monthlyExpenses, v)} unit="€" />
            ))}
            <h3 className="font-semibold">{t("section_annualExpenses")}</h3>
            {Object.entries(annualExpenses).map(([key, value]) => (
                <ParameterInput key={key} label={t(expenseLabels[key as keyof typeof expenseLabels])} value={value} onValueChange={(v) => setAnnualExpense(key as keyof typeof annualExpenses, v)} unit="€" />
            ))}
        </div>
    );
};

const SimulationParameters = () => {
    const { t } = useTranslation();
    const { simulationRuns, setValue } = useParametersStore();

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">{t("section_simulation")}</h3>
            <ParameterInput label={t("label_simulationRuns")} value={simulationRuns} onValueChange={(v) => setValue("simulationRuns", v)} />
        </div>
    );
}

const ScenarioManager = () => {
    const { t } = useTranslation();
    const { scenarios, saveScenario, loadScenario, deleteScenario } = useParametersStore();
    const [scenarioName, setScenarioName] = useState("");

    const handleSave = () => {
        if (scenarioName) {
            saveScenario(scenarioName);
            setScenarioName("");
        }
    };

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">{t("section_scenarios")}</h3>
            <div className="flex space-x-2">
                <Input
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder={t("placeholder_scenarioName")}
                />
                <Button onClick={handleSave}>{t("btn_saveScenario")}</Button>
            </div>
            <div className="space-y-2">
                {scenarios.map((scenario) => (
                    <div key={scenario.name} className="flex items-center justify-between">
                        <span>{scenario.name}</span>
                        <div className="space-x-1">
                            <Button variant="outline" size="sm" onClick={() => loadScenario(scenario.name)}>{t("btn_loadScenario")}</Button>
                            <Button variant="destructive" size="sm" onClick={() => deleteScenario(scenario.name)}>{t("btn_deleteScenario")}</Button>
                        </div>
                    </div>
                ))}
                {scenarios.length === 0 && <p className="text-sm text-muted-foreground">{t("message_noScenarios")}</p>}
            </div>
        </div>
    );
};

export const ParametersForm = () => {
  return (
    <div className="space-y-6">
      <FixedParameters />
      <hr/>
      <VariableParameters />
      <hr/>
      <VolatilityParameters />
      <hr/>
      <ExpenseParameters />
      <hr/>
      <SimulationParameters />
      <hr/>
      <ScenarioManager />
    </div>
  );
};
