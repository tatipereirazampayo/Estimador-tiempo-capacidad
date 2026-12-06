export type MeasurementUnit = 'kg' | 'm³' | 'L' | 'unidades';

export interface EstimatorInputStrings {
  orderCount: string;
  avgOrderLoad: string;
  vehicleCapacity: string;
  dailyHours: string;
  unit: MeasurementUnit;
}

export interface EstimatorInputs {
  orderCount: number;
  avgOrderLoad: number;
  vehicleCapacity: number;
  dailyHours: number;
  unit: MeasurementUnit;
}

export interface ValidationErrors {
  orderCount?: string;
  avgOrderLoad?: string;
  vehicleCapacity?: string;
  dailyHours?: string;
}

export interface VehicleAllocation {
  vehicleIndex: number;
  assignedLoad: number;
  utilizationPercent: number;
}

export interface EstimationResult {
  id: string;
  calculatedAt: string;
  inputs: EstimatorInputs;
  totalLoad: number;
  equivalentLoads: number;
  minVehicles: number;
  totalEstimatedHours: number;
  parallelShiftHours: number;
  equivalentDays: number;
  fleetUtilizationPercent: number;
  idleCapacity: number;
  allocations: VehicleAllocation[];
}

export const UNIT_LABELS: Record<MeasurementUnit, string> = {
  kg: 'kg',
  'm³': 'm³',
  L: 'L',
  unidades: 'unidades',
};

const FLOAT_EPSILON = 1e-9;

function parseLocaleNumericString(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return NaN;
  const normalized = trimmed.replace(',', '.');
  return Number(normalized);
}

export function validateEstimatorInputs(
  raw: EstimatorInputStrings
): { valid: true; data: EstimatorInputs } | { valid: false; errors: ValidationErrors } {
  const errors: ValidationErrors = {};

  const orderTrimmed = raw.orderCount.trim();
  const avgTrimmed = raw.avgOrderLoad.trim();
  const capTrimmed = raw.vehicleCapacity.trim();
  const hoursTrimmed = raw.dailyHours.trim();

  let orderCount = NaN;
  if (!orderTrimmed) {
    errors.orderCount = 'Este campo es obligatorio.';
  } else {
    orderCount = parseLocaleNumericString(orderTrimmed);
    if (!Number.isFinite(orderCount)) {
      errors.orderCount = 'Ingresa un valor numérico válido.';
    } else if (orderCount < 0) {
      errors.orderCount = 'La cantidad de pedidos no puede ser negativa.';
    } else if (!Number.isInteger(orderCount)) {
      errors.orderCount = 'Ingresa un número entero de pedidos.';
    }
  }

  let avgOrderLoad = NaN;
  if (!avgTrimmed) {
    errors.avgOrderLoad = 'Este campo es obligatorio.';
  } else {
    avgOrderLoad = parseLocaleNumericString(avgTrimmed);
    if (!Number.isFinite(avgOrderLoad)) {
      errors.avgOrderLoad = 'Ingresa un valor numérico válido.';
    } else if (avgOrderLoad < 0) {
      errors.avgOrderLoad = 'El volumen o peso promedio no puede ser negativo.';
    }
  }

  let vehicleCapacity = NaN;
  if (!capTrimmed) {
    errors.vehicleCapacity = 'Este campo es obligatorio.';
  } else {
    vehicleCapacity = parseLocaleNumericString(capTrimmed);
    if (!Number.isFinite(vehicleCapacity)) {
      errors.vehicleCapacity = 'Ingresa un valor numérico válido.';
    } else if (vehicleCapacity < 0) {
      errors.vehicleCapacity = 'La capacidad del vehículo no puede ser negativa.';
    } else if (vehicleCapacity === 0) {
      errors.vehicleCapacity = 'La capacidad del vehículo debe ser mayor que 0.';
    }
  }

  let dailyHours = NaN;
  if (!hoursTrimmed) {
    errors.dailyHours = 'Este campo es obligatorio.';
  } else {
    dailyHours = parseLocaleNumericString(hoursTrimmed);
    if (!Number.isFinite(dailyHours)) {
      errors.dailyHours = 'Ingresa un valor numérico válido.';
    } else if (dailyHours < 0) {
      errors.dailyHours = 'Las horas disponibles no pueden ser negativas.';
    } else if (dailyHours === 0) {
      errors.dailyHours = 'Las horas disponibles deben ser mayores que 0.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      orderCount,
      avgOrderLoad,
      vehicleCapacity,
      dailyHours,
      unit: raw.unit,
    },
  };
}

export function calculateEstimation(inputs: EstimatorInputs): EstimationResult {
  const { orderCount, avgOrderLoad, vehicleCapacity, dailyHours } = inputs;
  const totalLoad = orderCount * avgOrderLoad;
  const equivalentLoads = totalLoad / vehicleCapacity;

  const minVehicles =
    totalLoad <= 0 ? 0 : Math.max(1, Math.ceil(equivalentLoads - FLOAT_EPSILON));

  // Al 100 % de operación, cada carga completa equivale a una jornada disponible (dailyHours) por vehículo.
  const totalEstimatedHours = equivalentLoads * dailyHours;
  const parallelShiftHours = minVehicles > 0 ? totalEstimatedHours / minVehicles : 0;
  const equivalentDays = dailyHours > 0 ? parallelShiftHours / dailyHours : 0;
  const totalFleetCapacity = minVehicles * vehicleCapacity;
  const idleCapacity = Math.max(0, totalFleetCapacity - totalLoad);
  const fleetUtilizationPercent =
    totalFleetCapacity > 0 ? Math.min(100, (totalLoad / totalFleetCapacity) * 100) : 0;

  const allocations: VehicleAllocation[] = [];
  let remainingLoad = totalLoad;
  const maxVisualized = Math.min(minVehicles, 24);
  for (let i = 1; i <= maxVisualized; i++) {
    const assignedLoad = Math.min(vehicleCapacity, Math.max(0, remainingLoad));
    remainingLoad -= assignedLoad;
    allocations.push({
      vehicleIndex: i,
      assignedLoad,
      utilizationPercent: vehicleCapacity > 0 ? (assignedLoad / vehicleCapacity) * 100 : 0,
    });
  }

  const now = new Date();
  const formattedTime = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    calculatedAt: formattedTime,
    inputs,
    totalLoad,
    equivalentLoads,
    minVehicles,
    totalEstimatedHours,
    parallelShiftHours,
    equivalentDays,
    fleetUtilizationPercent,
    idleCapacity,
    allocations,
  };
}

export function formatNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatFixed(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(results: EstimationResult[]): string {
  const headers = [
    'Hora de cálculo',
    'Cantidad de pedidos',
    'Promedio por pedido',
    'Unidad',
    'Capacidad por vehículo',
    'Horas diarias disponibles',
    'Carga total',
    'Cargas equivalentes',
    'Vehículos mínimos requeridos',
    'Tiempo total estimado (horas-vehículo)',
    'Tiempo paralelo estimado (horas)',
    'Aprovechamiento de flota (%)',
    'Capacidad ociosa',
  ];

  const rows = results.map((item) => [
    item.calculatedAt,
    item.inputs.orderCount,
    Number(item.inputs.avgOrderLoad.toFixed(4)),
    item.inputs.unit,
    Number(item.inputs.vehicleCapacity.toFixed(4)),
    Number(item.inputs.dailyHours.toFixed(4)),
    Number(item.totalLoad.toFixed(4)),
    Number(item.equivalentLoads.toFixed(4)),
    item.minVehicles,
    Number(item.totalEstimatedHours.toFixed(2)),
    Number(item.parallelShiftHours.toFixed(2)),
    Number(item.fleetUtilizationPercent.toFixed(2)),
    Number(item.idleCapacity.toFixed(4)),
  ]);

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadCsvFile(results: EstimationResult[], filename: string): void {
  if (results.length === 0) return;
  const csvContent = buildCsvContent(results);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
