import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ParametersForm } from "@/components/ParametersForm";
import { useSimulationWorker } from "@/hooks/useSimulationWorker";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { SimulationChart } from "@/components/SimulationChart";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/ThemeProvider";
import { Moon, Sun } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function App() {
  const { t, i18n } = useTranslation();
  const { results, isLoading, error, runSimulation } = useSimulationWorker();
  const { setTheme } = useTheme();

  useEffect(() => {
    if (error) {
      console.error("Simulation error:", error);
    }
  }, [error]);

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null) return "--";
    return `€${Math.round(value).toLocaleString()}`;
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const exportPdf = () => {
    const input = document.getElementById("mainContainer");
    if (input) {
      html2canvas(input).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("l", "pt", "a4");
        const imgWidth = 841.89; // A4 width in pt
        const pageHeight = 595.28; // A4 height in pt
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const imgHeight = (canvasHeight * imgWidth) / canvasWidth;
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
        const date = new Date();
        const filename =
          "retirecalc_" +
          date.getFullYear() +
          "-" +
          String(date.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(date.getDate()).padStart(2, "0") +
          ".pdf";
        pdf.save(filename);
      });
    }
  };

  return (
    <div id="mainContainer" className="flex flex-col h-screen bg-background text-foreground">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-xl font-bold">{t("title_main")}</h1>
        <div className="flex items-center space-x-4">
          <Button onClick={exportPdf} variant="outline">{t("btn_exportPdf")}</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">{t("languageLabel")}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => changeLanguage("en")}>
                English
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeLanguage("de")}>
                Deutsch
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>
                Light
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>
                Dark
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 p-4 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full">
          {/* Left Column: Parameters */}
          <div className="lg:col-span-1 h-full overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>{t("section_parameters")}</CardTitle>
              </Header>
              <CardContent>
                <ParametersForm />
                <Button
                  onClick={runSimulation}
                  disabled={isLoading}
                  className="mt-4 w-full"
                >
                  {isLoading ? t("btn_running") : t("btn_runSimulation")}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-2 h-full flex flex-col gap-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>{t("label_successRate")}</CardTitle>
                </Header>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {results
                      ? `${(results.successProbability * 100).toFixed(1)}%`
                      : "--"}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t("label_medianAssets")}</CardTitle>
                </Header>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      results?.assetPercentiles.median.slice(-1)[0]
                    )}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t("label_worstCase")}</CardTitle>
                </Header>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      results?.assetPercentiles.p10.slice(-1)[0]
                    )}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <Card className="flex-1 flex flex-col">
              <CardHeader>
                <CardTitle>{t("section_results")}</CardTitle>
              </Header>
              <CardContent className="flex-1">
                {isLoading && (
                  <div className="flex items-center justify-center h-full">
                    {t("loading")}
                  </div>
                )}
                {error && (
                  <div className="flex items-center justify-center h-full text-red-500">
                    {error}
                  </div>
                )}
                {results && !isLoading && !error && (
                  <SimulationChart results={results} />
                )}
                {!results && !isLoading && !error && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    {t("run_simulation_prompt")}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
