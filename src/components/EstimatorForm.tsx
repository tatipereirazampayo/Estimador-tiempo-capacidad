import React from 'react';
import { AlertCircle, Calculator, RotateCcw } from 'lucide-react';
import {
  EstimatorInputStrings,
  MeasurementUnit,
  UNIT_LABELS,
  ValidationErrors,
} from '../lib/estimator';

interface EstimatorFormProps {
  values: EstimatorInputStrings;
  errors: ValidationErrors;
  onChange: (field: keyof EstimatorInputStrings, value: string) => void;
  onUnitChange: (unit: MeasurementUnit) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
  onLoadPreset: (preset: EstimatorInputStrings) => void;
  firstInputRef: React.RefObject<HTMLInputElement | null>;
}

const UNITS: MeasurementUnit[] = ['kg', 'm³', 'L', 'unidades'];

const PRESETS: { label: string; values: EstimatorInputStrings }[] = [
  {
    label: 'Reparto urbano',
    values: {
      orderCount: '120',
      avgOrderLoad: '15',
      vehicleCapacity: '450',
      dailyHours: '8',
      unit: 'kg',
    },
  },
  {
    label: 'Carga volumétrica',
    values: {
      orderCount: '85',
      avgOrderLoad: '0.45',
      vehicleCapacity: '12',
      dailyHours: '10',
      unit: 'm³',
    },
  },
];

export function EstimatorForm({
  values,
  errors,
  onChange,
  onUnitChange,
  onSubmit,
  onReset,
  onLoadPreset,
  firstInputRef,
}: EstimatorFormProps) {
  const unitLabel = UNIT_LABELS[values.unit];

  return (
    <section
      aria-labelledby="form-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5 border-b border-slate-200">
        <div>
          <h2 id="form-heading" className="text-lg font-semibold text-slate-900">
            Parámetros de operación
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ingresa los datos base de tus entregas para estimar la flota y el tiempo.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-sm font-medium text-slate-700">Unidad de volumen o peso</span>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onLoadPreset(preset.values)}
                className="underline decoration-slate-300 underline-offset-4 hover:text-blue-700 hover:decoration-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label="Unidad de medida"
          className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {UNITS.map((unit) => {
            const active = values.unit === unit;
            return (
              <button
                key={unit}
                type="button"
                onClick={() => onUnitChange(unit)}
                aria-pressed={active}
                className={`py-2 px-3 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {UNIT_LABELS[unit]}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="orderCount" className="block text-sm font-medium text-slate-800">
            Cantidad de pedidos
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Número total de entregas programadas para atender.
          </p>
          <div className="mt-2 relative">
            <input
              ref={firstInputRef}
              id="orderCount"
              name="orderCount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Ej. 120"
              value={values.orderCount}
              onChange={(e) => onChange('orderCount', e.target.value)}
              aria-invalid={Boolean(errors.orderCount)}
              aria-describedby={errors.orderCount ? 'orderCount-error' : undefined}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-20 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.orderCount
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
              pedidos
            </span>
          </div>
          {errors.orderCount && (
            <p
              id="orderCount-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.orderCount}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="avgOrderLoad" className="block text-sm font-medium text-slate-800">
            Volumen o peso promedio por pedido
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Carga media de cada pedido expresada en {unitLabel}.
          </p>
          <div className="mt-2 relative">
            <input
              id="avgOrderLoad"
              name="avgOrderLoad"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ej. 15"
              value={values.avgOrderLoad}
              onChange={(e) => onChange('avgOrderLoad', e.target.value)}
              aria-invalid={Boolean(errors.avgOrderLoad)}
              aria-describedby={errors.avgOrderLoad ? 'avgOrderLoad-error' : undefined}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-20 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.avgOrderLoad
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
              {unitLabel}
            </span>
          </div>
          {errors.avgOrderLoad && (
            <p
              id="avgOrderLoad-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.avgOrderLoad}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="vehicleCapacity" className="block text-sm font-medium text-slate-800">
            Capacidad de cada vehículo
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Capacidad máxima útil por unidad en {unitLabel}.
          </p>
          <div className="mt-2 relative">
            <input
              id="vehicleCapacity"
              name="vehicleCapacity"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ej. 450"
              value={values.vehicleCapacity}
              onChange={(e) => onChange('vehicleCapacity', e.target.value)}
              aria-invalid={Boolean(errors.vehicleCapacity)}
              aria-describedby={errors.vehicleCapacity ? 'vehicleCapacity-error' : undefined}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-20 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.vehicleCapacity
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
              {unitLabel}
            </span>
          </div>
          {errors.vehicleCapacity && (
            <p
              id="vehicleCapacity-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.vehicleCapacity}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dailyHours" className="block text-sm font-medium text-slate-800">
            Horas disponibles de operación diaria
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Duración de la jornada operativa en la que cada vehículo trabaja al 100 %.
          </p>
          <div className="mt-2 relative">
            <input
              id="dailyHours"
              name="dailyHours"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ej. 8"
              value={values.dailyHours}
              onChange={(e) => onChange('dailyHours', e.target.value)}
              aria-invalid={Boolean(errors.dailyHours)}
              aria-describedby={errors.dailyHours ? 'dailyHours-error' : undefined}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-20 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.dailyHours
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
              horas / día
            </span>
          </div>
          {errors.dailyHours && (
            <p
              id="dailyHours-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.dailyHours}</span>
            </p>
          )}
        </div>

        <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Calcular</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      </form>
    </section>
  );
}
