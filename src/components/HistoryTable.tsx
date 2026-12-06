import { Download, Trash2 } from 'lucide-react';
import {
  EstimationResult,
  UNIT_LABELS,
  formatFixed,
  formatNumber,
} from '../lib/estimator';

interface HistoryTableProps {
  history: EstimationResult[];
  activeId: string | null;
  onSelect: (item: EstimationResult) => void;
  onExportAll: () => void;
  onExportRow: (item: EstimationResult) => void;
  onClearHistory: () => void;
}

export function HistoryTable({
  history,
  activeId,
  onSelect,
  onExportAll,
  onExportRow,
  onClearHistory,
}: HistoryTableProps) {
  return (
    <section
      id="historial"
      aria-labelledby="history-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="history-heading" className="text-lg font-semibold text-slate-900">
            Historial de escenarios calculados
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Compara estimaciones recientes y exporta uno o todos los escenarios a un archivo CSV.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExportAll}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Exportar historial CSV</span>
            </button>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Borrar historial</span>
            </button>
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">
          Cada vez que pulses «Calcular», el resultado quedará registrado aquí para comparación y
          descarga masiva en CSV.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Hora</th>
                <th className="py-2.5 px-3 text-right">Pedidos</th>
                <th className="py-2.5 px-3 text-right">Prom. / pedido</th>
                <th className="py-2.5 px-3 text-right">Cap. vehículo</th>
                <th className="py-2.5 px-3 text-right">Horas / día</th>
                <th className="py-2.5 px-3 text-right">Vehículos mín.</th>
                <th className="py-2.5 px-3 text-right">Tiempo total</th>
                <th className="py-2.5 px-3 text-right">Uso flota</th>
                <th className="py-2.5 pl-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((item) => {
                const isActive = item.id === activeId;
                const unitLabel = UNIT_LABELS[item.inputs.unit];
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isActive ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {item.calculatedAt}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      {formatNumber(item.inputs.orderCount, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatNumber(item.inputs.avgOrderLoad)} {unitLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatNumber(item.inputs.vehicleCapacity)} {unitLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatNumber(item.inputs.dailyHours)} h
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatNumber(item.minVehicles, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                      {formatFixed(item.totalEstimatedHours, 2)} h
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatFixed(item.fleetUtilizationPercent, 1)} %
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="text-xs font-medium text-blue-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Ver
                        </button>
                        <button
                          type="button"
                          onClick={() => onExportRow(item)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          CSV
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
