// Exchange rate service using Frankfurter API (free, no API key needed)
export interface ExchangeRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export async function getExchangeRates(
  baseCurrency: string = "USD",
  targetCurrencies?: string[]
): Promise<ExchangeRates | null> {
  try {
    const url = new URL("https://api.frankfurter.dev/v1/latest");
    url.searchParams.set("base", baseCurrency.toUpperCase());
    if (targetCurrencies?.length) {
      url.searchParams.set("symbols", targetCurrencies.join(","));
    }

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error("Exchange rate fetch failed:", response.statusText);
      return null;
    }

    const data: ExchangeRates = await response.json();
    return data;
  } catch (error) {
    console.error("Exchange rate error:", error);
    return null;
  }
}

export async function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number | null> {
  const rates = await getExchangeRates(fromCurrency, [toCurrency]);
  if (!rates?.rates[toCurrency.toUpperCase()]) return null;
  return amount * rates.rates[toCurrency.toUpperCase()];
}

// Get all supported currencies
export async function getSupportedCurrencies(): Promise<string[]> {
  try {
    const response = await fetch("https://api.frankfurter.dev/v1/currencies");
    if (!response.ok) return [];
    const currencies: Record<string, string> = await response.json();
    return Object.keys(currencies);
  } catch (error) {
    console.error("Failed to fetch supported currencies:", error);
    return [];
  }
}
