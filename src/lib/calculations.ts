import { Reading, Rate, ConsumptionData } from "@/types/meter";

export const calculateConsumption = (
  currentReading: Reading,
  previousReading: Reading | null,
  rate: number
): ConsumptionData | null => {
  if (!previousReading) {
    return null;
  }

  const consumption = currentReading.index - previousReading.index;
  const amount = consumption * rate;

  const currentDate = new Date(currentReading.date);
  const previousDate = new Date(previousReading.date);
  const days = Math.ceil(
    (currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const dailyAverage = days > 0 ? consumption / days : 0;

  return {
    consumption: Math.round(consumption * 10) / 10,
    amount: Math.round(amount),
    days,
    dailyAverage: Math.round(dailyAverage * 100) / 100,
    rate,
  };
};

export const getRateForDate = (rates: Rate[], date: string): Rate => {
  const targetDate = new Date(date);

  const applicableRates = rates
    .filter((rate) => {
      const startDate = new Date(rate.startDate);
      const endDate = rate.endDate ? new Date(rate.endDate) : null;

      return (
        targetDate >= startDate && (!endDate || targetDate <= endDate)
      );
    })
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

  return applicableRates[0] || rates[rates.length - 1];
};

export const validateReading = (
  index: number,
  date: string,
  lastReading: Reading | null
): { valid: boolean; error?: string } => {
  if (index < 0 || index > 99999.9) {
    return {
      valid: false,
      error: "L'indice doit être entre 0 et 99999.9 kWh",
    };
  }

  if (lastReading) {
    if (index < lastReading.index) {
      return {
        valid: false,
        error: "L'indice doit être supérieur ou égal au dernier relevé",
      };
    }

    const lastDate = new Date(lastReading.date);
    const currentDate = new Date(date);

    if (currentDate < lastDate) {
      return {
        valid: false,
        error: "La date ne peut pas être antérieure au dernier relevé",
      };
    }
  }

  return { valid: true };
};

export const formatNumber = (num: number, decimals: number = 1): string => {
  return num.toLocaleString("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatCurrency = (amount: number): string => {
  return `${Math.round(amount)} F`;
};
