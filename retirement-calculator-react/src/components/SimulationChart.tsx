import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import { SimulationFullResult } from "@/hooks/useSimulationWorker";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface SimulationChartProps {
  results: SimulationFullResult;
}

export const SimulationChart = ({ results }: SimulationChartProps) => {
  const data = {
    labels: results.ages,
    datasets: [
      {
        type: "line" as const,
        label: "Assets 10th Percentile",
        data: results.assetPercentiles.p10,
        borderColor: "hsl(var(--destructive))",
        backgroundColor: "hsl(var(--destructive))",
        yAxisID: "y-assets",
        fill: false,
      },
      {
        type: "line" as const,
        label: "Assets Median",
        data: results.assetPercentiles.median,
        borderColor: "hsl(var(--primary))",
        backgroundColor: "hsl(var(--primary))",
        yAxisID: "y-assets",
        fill: false,
      },
      {
        type: "line" as const,
        label: "Assets 90th Percentile",
        data: results.assetPercentiles.p90,
        borderColor: "hsl(var(--success))", // Assuming you add a success color
        backgroundColor: "hsl(var(--success))",
        yAxisID: "y-assets",
        fill: false,
      },
      {
        type: "bar" as const,
        label: "Spending Median",
        data: results.spendingPercentiles.median,
        backgroundColor: "hsl(var(--secondary))",
        yAxisID: "y-spending",
      },
    ],
  };

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Simulation Results",
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat("de-DE", {
                style: "currency",
                currency: "EUR",
              }).format(context.parsed.y);
            }
            return label;
          },
        },
      },
    },
    scales: {
      "y-assets": {
        type: "linear",
        display: true,
        position: "left",
        title: {
          display: true,
          text: "Asset Value (€)",
        },
        ticks: {
          callback: (value) => `€${Number(value).toLocaleString()}`,
        },
      },
      "y-spending": {
        type: "linear",
        display: true,
        position: "right",
        title: {
          display: true,
          text: "Monthly Spending (€)",
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          callback: (value) => `€${Number(value).toLocaleString()}`,
        },
      },
    },
  };

  return <div style={{ height: "100%" }}><Line data={data} options={options as any} /></div>;
};
