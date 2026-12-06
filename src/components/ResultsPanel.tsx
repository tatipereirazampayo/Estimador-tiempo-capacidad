import { Download, Truck } from 'lucide-react';
import {
  EstimationResult,
  UNIT_LABELS,
  formatFixed,
  formatNumber,
} from '../lib/estimator';

interface ResultsPanelProps {
  result: EstimationResult | null;
  onExportCurrent: () => void;
  onLoadSampleAndCalculate: () => void;
}

export function ResultsPanel({
  result,
  onExportCurrent,
  onLoadSampleAndCalculate,
}: ResultsPanelProps) {
  if (!result) {
    return (
      <section
        aria-labelledby="results-empty-heading"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between min-h-[420px]"
      >
        <div className="pb-5 border-b border-slate-200">
          <h2 id="results-empty-heading" className="text-lg font-semibold text-slate-900">
            Resultados estimados
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Completa los parámetros y pulsa «Calcular» para obtener la flota mínima y las horas
            totales estimadas.
          </p>
        </div>

        <div className="py-12 text-center max-w-md mx-auto">
          <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
            <Truck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Sin cálculo activo todavía
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Aquí verás el número mínimo de vehículos requeridos, el tiempo total estimado en horas
            al 100 % de operación, el desglose por unidad y la opción para descargar en CSV.
          </p>
          <button
            type="button"
            onClick={onLoadSampleAndCalculate}
            className="mt-6 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Cargar ejemplo y calcular
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Operación asumida al 100 % de capacidad</span>
          <span aria-hidden="true">·</span>
          <span>Exportación compatible con Excel (CSV UTF-8)</span>
        </div>
      </section>
    );
  }

  const unitLabel = UNIT_LABELS[result.inputs.unit];
  const vehicleWord = result.minVehicles === 1 ? 'vehículo' : 'vehículos';

  return (
    <section
      aria-labelledby="results-heading"
      aria-live="polite"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="results-heading" className="text-lg font-semibold text-slate-900">
            Resultados estimados
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Calculado a las {result.calculatedAt} · Asumiendo operación al 100 %
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCurrent}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Exportar CSV</span>
        </button>
      </div>

      {/* Primary KPI Pair */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 py-6 border-b border-slate-200">
        <div className="pb-5 sm:pb-0 sm:pr-6">
          <p className="text-sm font-medium text-slate-600">
            Número mínimo de vehículos requeridos
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatNumber(result.minVehicles, 0)}{' '}
            <span className="text-lg font-semibold text-slate-600 font-sans">
              {vehicleWord}
            </span>
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            Carga total: {formatNumber(result.totalLoad)} {unitLabel} ·{' '}
            {formatFixed(result.equivalentLoads, 2)} cargas completas
          </p>
        </div>

        <div className="pt-5 sm:pt-0 sm:pl-6">
          <p className="text-sm font-medium text-slate-600">
            Tiempo total estimado (horas-vehículo)
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-blue-700 font-mono tabular-nums">
            {formatFixed(result.totalEstimatedHours, 2)}{' '}
            <span className="text-lg font-semibold text-slate-600 font-sans">horas</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            En paralelo con {result.minVehicles} {vehicleWord}:{' '}
            <span className="font-medium text-slate-700">
              {formatFixed(result.parallelShiftHours, 2)} h
            </span>{' '}
            · {formatFixed(result.equivalentDays, 2)} jornadas
          </p>
        </div>
      </div>

      {/* Fleet Capacity Distribution */}
      {result.minVehicles > 0 && (
        <div className="py-6 border-b border-slate-200">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Distribución estimada de carga por vehículo
            </h3>
            <span className="text-xs text-slate-600 tabular-nums">
              Aprovechamiento promedio de flota: {formatFixed(result.fleetUtilizationPercent, 1)} %
            </span>
          </div>

          <div className="space-y-2.5">
            {result.allocations.map((item) => (
              <div key={item.vehicleIndex} className="flex items-center gap-3 text-xs">
                <span className="w-24 shrink-0 font-medium text-slate-700 tabular-nums">
                  Vehículo {item.vehicleIndex}
                </span>
                <div
                  className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(item.utilizationPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Ocupación del vehículo ${item.vehicleIndex}`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      item.utilizationPercent >= 99.9 ? 'bg-blue-700' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(100, item.utilizationPercent)}%` }}
                  />
                </div>
                <span className="w-32 shrink-0 text-right font-mono tabular-nums text-slate-700">
                  {formatNumber(item.assignedLoad)} {unitLabel} ({formatFixed(item.utilizationPercent, 0)} %)
                </span>
              </div>
            ))}
          </div>

          {result.minVehicles > result.allocations.length && (
            <p className="mt-3 text-xs text-slate-500 tabular-nums">
              Mostrando los primeros {result.allocations.length} vehículos de{' '}
              {formatNumber(result.minVehicles, 0)} requeridos.
            </p>
          )}
        </div>
      )}

      {/* Breakdown Table */}
      <div id="desglose" className="pt-6 scroll-mt-24">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Desglose de métricas operativas
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Concepto</th>
                <th className="py-2.5 px-4">Fórmula aplicada</th>
                <th className="py-2.5 pl-4 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 pr-4 text-slate-700">Carga total requerida</td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  Pedidos × Promedio por pedido
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900">
                  {formatNumber(result.totalLoad)} {unitLabel}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-700">Cargas equivalentes</td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  Carga total / Capacidad del vehículo
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900">
                  {formatFixed(result.equivalentLoads, 2)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Vehículos mínimos requeridos
                </td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  Redondeo superior de cargas equivalentes
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {formatNumber(result.minVehicles, 0)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  Tiempo total estimado (100 % operación)
                </td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  Cargas equivalentes × Horas diarias
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums font-semibold text-blue-700">
                  {formatFixed(result.totalEstimatedHours, 2)} h
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-700">
                  Tiempo de entrega en paralelo (flota mínima)
                </td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  Tiempo total / Vehículos requeridos
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900">
                  {formatFixed(result.parallelShiftHours, 2)} h
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-700">Capacidad ociosa disponible</td>
                <td className="py-2.5 px-4 text-xs text-slate-500">
                  (Vehículos × Capacidad) − Carga total
                </td>
                <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900">
                  {formatNumber(result.idleCapacity)} {unitLabel}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
