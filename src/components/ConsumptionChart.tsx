import { Reading, Rate } from "@/types/meter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { calculateConsumption, getRateForDate } from "@/lib/calculations";
import { TrendingUp } from "lucide-react";

interface ConsumptionChartProps {
  readings: Reading[];
  rates: Rate[];
}

export const ConsumptionChart = ({
  readings,
  rates,
}: ConsumptionChartProps) => {
  const sortedReadings = [...readings].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const chartData = sortedReadings
    .map((reading, index) => {
      if (index === 0) return null;

      const previousReading = sortedReadings[index - 1];
      const rate = getRateForDate(rates, reading.date);
      const consumption = calculateConsumption(reading, previousReading, rate.value);

      if (!consumption) return null;

      return {
        date: new Date(reading.date).toLocaleDateString("fr-FR", {
          month: "short",
          year: "2-digit",
        }),
        consumption: consumption.consumption,
        amount: consumption.amount,
      };
    })
    .filter(Boolean);

  if (chartData.length === 0) {
    return (
      <Card className="bg-gradient-card shadow-medium animate-fade-in">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-secondary">
              <TrendingUp className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <CardTitle>Évolution de la consommation</CardTitle>
              <CardDescription>
                Graphique de vos consommations mensuelles
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            Ajoutez au moins deux relevés pour voir le graphique d'évolution.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card shadow-medium animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-electric">
            <TrendingUp className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <CardTitle>Évolution de la consommation</CardTitle>
            <CardDescription>
              Graphique de vos consommations mensuelles
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              label={{
                value: "kWh",
                angle: -90,
                position: "insideLeft",
                style: { fill: "hsl(var(--muted-foreground))" },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              formatter={(value: number, name: string) => {
                if (name === "consumption") return [`${value.toFixed(1)} kWh`, "Consommation"];
                return [value, name];
              }}
            />
            <Line
              type="monotone"
              dataKey="consumption"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
