const CURRENCY_FORMATS: Record<string, { locale: string; currency: string }> = {
  USD: { locale: "en-US", currency: "USD" },
  EUR: { locale: "de-DE", currency: "EUR" },
  GBP: { locale: "en-GB", currency: "GBP" },
  JPY: { locale: "ja-JP", currency: "JPY" },
  ARS: { locale: "es-AR", currency: "ARS" },
  BRL: { locale: "pt-BR", currency: "BRL" },
  CAD: { locale: "en-CA", currency: "CAD" },
  AUD: { locale: "en-AU", currency: "AUD" },
  MXN: { locale: "es-MX", currency: "MXN" },
};

export function formatCurrency(
  amount: number,
  currencyCode: string = "USD"
): string {
  const format = CURRENCY_FORMATS[currencyCode] ?? {
    locale: "en-US",
    currency: currencyCode,
  };

  try {
    return new Intl.NumberFormat(format.locale, {
      style: "currency",
      currency: format.currency,
      minimumFractionDigits: currencyCode === "JPY" ? 0 : 2,
      maximumFractionDigits: currencyCode === "JPY" ? 0 : 2,
    }).format(amount);
  } catch {
    // Fallback for unsupported currencies
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

export function parseCurrencyInput(input: string): number | null {
  // Remove currency symbols, commas, spaces
  const cleaned = input.replace(/[^0-9.\-]/g, "");

  if (cleaned === "" || cleaned === "-" || cleaned === ".") {
    return null;
  }

  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}

export function formatCompactCurrency(
  amount: number,
  currencyCode: string = "USD"
): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 1_000_000) {
    return `${sign}${formatCurrency(abs / 1_000_000, currencyCode).replace(/\.00$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${formatCurrency(abs / 1_000, currencyCode).replace(/\.00$/, "")}K`;
  }
  return formatCurrency(amount, currencyCode);
}
