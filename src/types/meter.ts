export interface Reading {
  id: string;
  date: string;
  index: number;
  notes?: string;
  createdAt: string;
  modifiedAt?: string;
}

export interface Rate {
  id: string;
  value: number;
  startDate: string;
  endDate?: string;
  reason?: string;
}

export interface ConsumptionData {
  consumption: number;
  amount: number;
  days: number;
  dailyAverage: number;
  rate: number;
}
