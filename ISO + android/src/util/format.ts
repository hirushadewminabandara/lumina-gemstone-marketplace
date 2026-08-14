// Formatting helpers mirroring Kotlin's String.format("%,.0f", ...) usage

export function fmtMoney(value: number): string {
  // Kotlin: String.format("%,.0f", value) -> thousands separators, no decimals
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function fmtMoneyCompact(value: number): string {
  // Kotlin: if maxPrice >= 500000 "$500k+" else formatted
  return `$${fmtMoney(value)}`;
}

export function fmtCarat(value: number): string {
  // Kotlin: String.format("%.1f", value)
  return value.toFixed(1);
}

export function fmtCaratTwo(value: number): string {
  // Kotlin: String.format("%.2f", value)
  return value.toFixed(2);
}

// Color helper used where the Kotlin code does Color(0xRRGGBB).copy(alpha = x)
export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
