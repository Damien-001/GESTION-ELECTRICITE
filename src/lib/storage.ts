import { Reading, Rate } from "@/types/meter";

const READINGS_KEY = "meter_readings";
const RATES_KEY = "meter_rates";

export const storage = {
  getReadings: (): Reading[] => {
    const data = localStorage.getItem(READINGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveReadings: (readings: Reading[]) => {
    localStorage.setItem(READINGS_KEY, JSON.stringify(readings));
  },

  getRates: (): Rate[] => {
    const data = localStorage.getItem(RATES_KEY);
    if (!data) {
      // Initialize with default rate
      const defaultRate: Rate = {
        id: "1",
        value: 200,
        startDate: new Date().toISOString().split("T")[0],
        reason: "Tarif initial",
      };
      storage.saveRates([defaultRate]);
      return [defaultRate];
    }
    return JSON.parse(data);
  },

  saveRates: (rates: Rate[]) => {
    localStorage.setItem(RATES_KEY, JSON.stringify(rates));
  },
};
