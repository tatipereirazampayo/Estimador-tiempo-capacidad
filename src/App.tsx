import React, { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { EstimatorForm } from './components/EstimatorForm';
import { HistoryTable } from './components/HistoryTable';
import { ResultsPanel } from './components/ResultsPanel';
import {
  EstimationResult,
  EstimatorInputStrings,
  MeasurementUnit,
  ValidationErrors,
  calculateEstimation,
  downloadCsvFile,
  validateEstimatorInputs,
} from './lib/estimator';

const INITIAL_INPUTS: EstimatorInputStrings = {
  orderCount: '',
  avgOrderLoad: '',
  vehicleCapacity: '',
  dailyHours: '',
  unit: 'kg',
};

const SAMPLE_INPUTS: EstimatorInputStrings = {
  orderCount: '120',
  avgOrderLoad: '15',
  vehicleCapacity: '450',
  dailyHours: '8',
  unit: 'kg',
};

export default function App() {
  const [inputs, setInputs] = useState<EstimatorInputStrings>(INITIAL_INPUTS);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [currentResult, setCurrentResult] = useState<EstimationResult | null>(null);
  const [history, setHistory] = useState<EstimationResult[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const firstInputRef = useRef<HTMLInputElement | null>(null);

  const handleFieldChange = (field: keyof EstimatorInputStrings, value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    if (field !== 'unit' && errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (notice) setNotice(null);
  };

  const handleUnitChange = (unit: MeasurementUnit) => {
    setInputs((prev) => ({ ...prev, unit }));
    if (notice) setNotice(null);
  };

  const runCalculation = (candidate: EstimatorInputStrings) => {
    const validation = validateEstimatorInputs(candidate);
    if (!validation.valid) {
      setErrors(validation.errors);
      const firstErrorField = (
        ['orderCount', 'avgOrderLoad', 'vehicleCapacity', 'dailyHours'] as const
      ).find((key) => validation.errors[key]);
      if (firstErrorField) {
        const el = document.getElementById(firstErrorField);
        el?.focus();
      }
      return;
    }

    setErrors({});
    setNotice(null);
    const result = calculateEstimation(validation.data);
    setCurrentResult(result);
    setHistory((prev) => [result, ...prev].slice(0, 20));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(inputs);
  };

  const handleReset = () => {
    setInputs((prev) => ({ ...INITIAL_INPUTS, unit: prev.unit }));
    setErrors({});
    setCurrentResult(null);
    setNotice(null);
    firstInputRef.current?.focus();
  };

  const handleLoadPreset = (preset: EstimatorInputStrings) => {
    setInputs(preset);
    setErrors({});
    setNotice(null);
    runCalculation(preset);
  };

  const handleLoadSampleAndCalculate = () => {
    setInputs(SAMPLE_INPUTS);
    runCalculation(SAMPLE_INPUTS);
  };

  const handleExportCurrent = () => {
    if (!currentResult) {
      setNotice('Realiza primero un cálculo para exportar los resultados a CSV.');
      firstInputRef.current?.focus();
      return;
    }
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile([currentResult], `estimacion_capacidad_${dateStamp}.csv`);
    setNotice(null);
  };

  const handleExportRow = (item: EstimationResult) => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile([item], `estimacion_capacidad_${dateStamp}.csv`);
  };

  const handleExportAll = () => {
    if (history.length === 0) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(history, `historial_estimaciones_${dateStamp}.csv`);
  };

  const handleSelectHistory = (item: EstimationResult) => {
    setCurrentResult(item);
    setInputs({
      orderCount: String(item.inputs.orderCount),
      avgOrderLoad: String(item.inputs.avgOrderLoad),
      vehicleCapacity: String(item.inputs.vehicleCapacity),
      dailyHours: String(item.inputs.dailyHours),
      unit: item.inputs.unit,
    });
    setErrors({});
    setNotice(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#calculadora"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Estimador de Capacidad
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#calculadora"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Calculadora
            </a>
            <a
              href="#desglose"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Desglose
            </a>
            <a
              href="#historial"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Historial
            </a>
            <a
              href="#metodologia"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Metodología
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportCurrent}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 sm:py-10 space-y-8">
        {/* Page Heading */}
        <section id="calculadora" className="scroll-mt-24">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Estimador de Tiempo y Capacidad en Entregas
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Calcula el número mínimo de vehículos necesarios y el tiempo total estimado en horas
              para completar tus pedidos bajo operación continua al 100 %.
            </p>
          </div>

          {notice && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
            >
              {notice}
            </div>
          )}

          {/* Primary 2-Column Workspace */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <EstimatorForm
                values={inputs}
                errors={errors}
                onChange={handleFieldChange}
                onUnitChange={handleUnitChange}
                onSubmit={handleSubmit}
                onReset={handleReset}
                onLoadPreset={handleLoadPreset}
                firstInputRef={firstInputRef}
              />
            </div>

            <div className="lg:col-span-7">
              <ResultsPanel
                result={currentResult}
                onExportCurrent={handleExportCurrent}
                onLoadSampleAndCalculate={handleLoadSampleAndCalculate}
              />
            </div>
          </div>
        </section>

        {/* Scenario Comparison History */}
        <HistoryTable
          history={history}
          activeId={currentResult?.id ?? null}
          onSelect={handleSelectHistory}
          onExportAll={handleExportAll}
          onExportRow={handleExportRow}
          onClearHistory={handleClearHistory}
        />

        {/* Methodology Reference */}
        <section
          id="metodologia"
          aria-labelledby="methodology-heading"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 scroll-mt-24"
        >
          <h2 id="methodology-heading" className="text-lg font-semibold text-slate-900">
            Criterio de cálculo y supuestos
          </h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600 leading-relaxed">
            <div>
              <h3 className="font-semibold text-slate-900">1. Carga total y flota mínima</h3>
              <p className="mt-1">
                Se multiplica la cantidad de pedidos por el volumen o peso promedio por pedido para
                obtener la carga total, y se divide entre la capacidad útil de un vehículo aplicando
                redondeo superior entero.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">2. Tiempo total estimado</h3>
              <p className="mt-1">
                Asumiendo que cada vehículo opera al 100 % durante las horas disponibles de jornada
                diaria, el esfuerzo total requerido en horas-vehículo equivale a las cargas
                equivalentes multiplicadas por las horas diarias.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">3. Operación paralela y CSV</h3>
              <p className="mt-1">
                Si todos los vehículos mínimos requeridos operan simultáneamente, se muestra también
                el tiempo paralelo de despacho. Los resultados pueden exportarse en cualquier momento
                a formato CSV compatible con hojas de cálculo.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Estimador de Tiempo y Capacidad · Planificación logística de entregas</span>
          <span>Cálculo local en navegador · Exportación CSV UTF-8</span>
        </div>
      </footer>
    </div>
  );
}
