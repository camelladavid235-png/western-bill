
// Western Bill currency conversion
// All stored balances remain in USD.

export const countryCurrencies: Record<string, string> = {
  Nigeria: "NGN",
  Brazil: "BRL",
  USA: "USD",
  "United Kingdom": "GBP",
  Portugal: "EUR",
  France: "EUR",
  Spain: "EUR",
  Canada: "CAD",
  Australia: "AUD",
  Ghana: "GHS",
  "South Africa": "ZAR",
  Angola: "AOA",
  Nicaragua: "NIO"
};

export async function loadExchangeRates(): Promise<Record<string, number>> {
  const response = await fetch(
    "https://open.er-api.com/v6/latest/USD"
  );

  if (!response.ok) {
    throw new Error("Unable to load exchange rates.");
  }

  const data = await response.json();

  if (data.result !== "success" || !data.rates) {
    throw new Error("Invalid exchange-rate response.");
  }

  return data.rates;
}

export function formatCurrency(
  amountUSD: number,
  country: string | null | undefined,
  rates: Record<string, number> | null
): string {
  const currency = countryCurrencies[country || ""] || "USD";
  const rate = currency === "USD" ? 1 : rates?.[currency];

  if (typeof rate !== "number" || !Number.isFinite(rate)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(Number(amountUSD) || 0);
  }

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency
  }).format((Number(amountUSD) || 0) * rate);
}

// Convert a customer's local currency amount back to USD.
export function convertToUSD(
  amountLocal: number,
  country: string | null | undefined,
  rates: Record<string, number> | null
): number | null {
  const currency = countryCurrencies[country || ""] || "USD";

  if (currency === "USD") {
    return amountLocal;
  }

  const rate = rates?.[currency];

  if (
    typeof rate !== "number" ||
    !Number.isFinite(rate) ||
    rate <= 0
  ) {
    return null;
  }

  return amountLocal / rate;
}
