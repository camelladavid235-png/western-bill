
// Western Bill currency conversion
// All stored balances remain in USD.

export const countryCurrencies: Record<string, string> = {
  Nigeria: "NGN",
  Ghana: "GHS",
  "South Africa": "ZAR",
  Brazil: "BRL",
  Portugal: "EUR",
  Angola: "AOA",
  Mozambique: "MZN",
  "Cabo Verde": "CVE",
  "United Kingdom": "GBP",
  USA: "USD",
  Canada: "CAD",
  Australia: "AUD",
  "New Zealand": "NZD",
  Ireland: "EUR",
  India: "INR",
  Jamaica: "JMD",
  Kenya: "KES",
  Uganda: "UGX",
  Tanzania: "TZS",
  Liberia: "LRD",
  "Sierra Leone": "SLE",
  Cameroon: "XAF",
  France: "EUR",
  Belgium: "EUR",
  Switzerland: "CHF",
  Luxembourg: "EUR",
  Monaco: "EUR",
  Senegal: "XOF",
  "Ivory Coast": "XOF",
  Benin: "XOF",
  Togo: "XOF",
  "DR Congo": "CDF",
  "Republic of Congo": "XAF",
  Madagascar: "MGA",
  Mali: "XOF",
  Niger: "XOF",
  Argentina: "ARS",
  Bolivia: "BOB",
  Chile: "CLP",
  Colombia: "COP",
  "Costa Rica": "CRC",
  Cuba: "CUP",
  "Dominican Republic": "DOP",
  Ecuador: "USD",
  "El Salvador": "USD",
  Guatemala: "GTQ",
  Honduras: "HNL",
  Mexico: "MXN",
  Nicaragua: "NIO",
  Panama: "USD",
  Paraguay: "PYG",
  Peru: "PEN",
  Spain: "EUR",
  Uruguay: "UYU",
  Venezuela: "VES",
  Germany: "EUR"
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
