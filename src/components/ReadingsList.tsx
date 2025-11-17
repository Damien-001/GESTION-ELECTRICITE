import { Reading, Rate } from "@/types/meter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { calculateConsumption, getRateForDate, formatNumber, formatCurrency } from "@/lib/calculations";
import { Trash2, History } from "lucide-react";

interface ReadingsListProps {
  readings: Reading[];
  rates: Rate[];
  onDelete: (id: string) => void;
}

export const ReadingsList = ({
  readings,
  rates,
  onDelete,
}: ReadingsListProps) => {
  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card className="bg-gradient-card shadow-medium animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-secondary">
            <History className="h-5 w-5 text-secondary-foreground" />
          </div>
          <div>
            <CardTitle>Historique des relevés</CardTitle>
            <CardDescription>
              Consultez tous vos relevés précédents
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sortedReadings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Aucun relevé enregistré. Commencez par ajouter votre premier relevé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Indice (kWh)</TableHead>
                  <TableHead className="text-right">Consommation</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedReadings.map((reading, index) => {
                  const previousReading =
                    index < sortedReadings.length - 1
                      ? sortedReadings[index + 1]
                      : null;

                  const rate = getRateForDate(rates, reading.date);
                  const consumption = calculateConsumption(
                    reading,
                    previousReading,
                    rate.value
                  );

                  return (
                    <TableRow key={reading.id}>
                      <TableCell className="font-medium">
                        {new Date(reading.date).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(reading.index)}
                      </TableCell>
                      <TableCell className="text-right">
                        {consumption ? (
                          <span className="text-primary font-semibold">
                            {formatNumber(consumption.consumption)} kWh
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {consumption ? (
                          <span className="font-semibold">
                            {formatCurrency(consumption.amount)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(reading.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
