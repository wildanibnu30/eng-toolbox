/**
 * CAD Export Utilities
 * Formats calculation results for CAD software parameter syntax
 */

/**
 * Format a numeric value for CAD parameter
 * @param value - The numeric value
 * @param unit - The unit (default: 'mm')
 * @param decimals - Number of decimal places (default: 3)
 * @returns Formatted string like "(50.025 mm)"
 */
export function formatForCAD(
  value: number,
  unit: string = 'mm',
  decimals: number = 3
): string {
  return `(${value.toFixed(decimals)} ${unit})`;
}

/**
 * Format tolerance value for CAD parameter
 * @param nominal - Nominal size
 * @param deviation - Deviation value (can be positive or negative)
 * @param unit - The unit (default: 'mm')
 * @param decimals - Number of decimal places (default: 3)
 * @returns Formatted string like "(50 + 0.025)" or "(50 - 0.025)"
 */
export function formatToleranceForCAD(
  nominal: number,
  deviation: number,
  unit: string = 'mm',
  decimals: number = 3
): string {
  const sign = deviation >= 0 ? '+' : '-';
  const absDeviation = Math.abs(deviation);
  return `(${nominal.toFixed(decimals)} ${sign} ${absDeviation.toFixed(decimals)} ${unit})`;
}

/**
 * Format a value with upper and lower limits for CAD
 * @param nominal - Nominal size
 * @param upperDeviation - Upper deviation
 * @param lowerDeviation - Lower deviation
 * @param unit - The unit (default: 'mm')
 * @returns Formatted string
 */
export function formatLimitsForCAD(
  nominal: number,
  upperDeviation: number,
  lowerDeviation: number,
  unit: string = 'mm'
): string {
  const formatDev = (dev: number) => {
    const sign = dev >= 0 ? '+' : '';
    return `${sign}${dev.toFixed(3)}`;
  };
  return `${nominal.toFixed(3)} ${unit} ${formatDev(upperDeviation)}/${formatDev(lowerDeviation)}`;
}

/**
 * Copy text to clipboard with visual feedback
 * @param text - Text to copy
 * @returns Promise<boolean> - Success status
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * Format bend allowance result for CAD
 * @param bendAllowance - Calculated bend allowance
 * @param unit - The unit (default: 'mm')
 * @returns Formatted string
 */
export function formatBendAllowanceForCAD(
  bendAllowance: number,
  unit: string = 'mm'
): string {
  return `(${bendAllowance.toFixed(3)} ${unit})`;
}

/**
 * Format weld weight for export
 * @param weight - Weight in kg
 * @returns Formatted string
 */
export function formatWeldWeightForCAD(weight: number): string {
  return `(${weight.toFixed(4)} kg)`;
}
