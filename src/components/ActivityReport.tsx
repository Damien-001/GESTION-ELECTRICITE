import { useState } from "react";
import { Reading, Rate } from "@/types/meter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  calculateConsumption,
  getRateForDate,
  formatNumber,
  formatCurrency,
} from "@/lib/calculations";
import { FileText, Printer } from "lucide-react";

interface ActivityReportProps {
  readings: Reading[];
  rates: Rate[];
}

export const ActivityReport = ({ readings, rates }: ActivityReportProps) => {
  const [open, setOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const filteredReadings = sortedReadings.filter((reading) => {
    const readingDate = new Date(reading.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start && readingDate < start) return false;
    if (end && readingDate > end) return false;
    return true;
  });

  const reportData = filteredReadings
    .map((reading, index) => {
      const previousReading = filteredReadings[index + 1];
      if (!previousReading) return null;

      const rate = getRateForDate(rates, reading.date);
      const consumption = calculateConsumption(reading, previousReading, rate.value);

      return {
        reading,
        previousReading,
        consumption,
        rate: rate.value,
      };
    })
    .filter(Boolean);

  const totalConsumption = reportData.reduce(
    (sum, data) => sum + (data?.consumption?.consumption || 0),
    0
  );

  const totalAmount = reportData.reduce(
    (sum, data) => sum + (data?.consumption?.amount || 0),
    0
  );

  const averageConsumption =
    reportData.length > 0 ? totalConsumption / reportData.length : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FileText className="h-4 w-4" />
          Générer un rapport
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Rapport d'activité</DialogTitle>
          <DialogDescription>
            Consultez vos statistiques de consommation sur une période donnée
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Filtrer par période</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Date de début</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Date de fin</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Statistiques globales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Nombre de relevés</p>
                  <p className="text-2xl font-bold">{filteredReadings.length}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Consommation totale</p>
                  <p className="text-2xl font-bold">
                    {formatNumber(totalConsumption)} kWh
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Montant total</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Consommation moyenne</p>
                  <p className="text-2xl font-bold">
                    {formatNumber(averageConsumption)} kWh
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Montant moyen</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(reportData.length > 0 ? totalAmount / reportData.length : 0)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Périodes</p>
                  <p className="text-2xl font-bold">{reportData.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Détail des consommations</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucune donnée disponible pour la période sélectionnée
                </p>
              ) : (
                <div className="space-y-4">
                  {reportData.map((data, index) => (
                    <div
                      key={data?.reading.id}
                      className="border border-border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">
                            Période {reportData.length - index}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(data?.previousReading.date).toLocaleDateString("fr-FR")} →{" "}
                            {new Date(data?.reading.date).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">
                            {formatNumber(data?.consumption?.consumption || 0)} kWh
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(data?.consumption?.amount || 0)}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Indice début: </span>
                          <span className="font-medium">
                            {formatNumber(data?.previousReading.index)} kWh
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Indice fin: </span>
                          <span className="font-medium">
                            {formatNumber(data?.reading.index)} kWh
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Durée: </span>
                          <span className="font-medium">
                            {data?.consumption?.days} jours
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Moyenne/jour: </span>
                          <span className="font-medium">
                            {formatNumber(data?.consumption?.dailyAverage || 0)} kWh
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Tarif: </span>
                          <span className="font-medium">{data?.rate} F/kWh</span>
                        </div>
                      </div>
                      {data?.reading.notes && (
                        <div className="pt-2 border-t border-border">
                          <p className="text-sm text-muted-foreground">Note: {data.reading.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handlePrint} className="gap-2">
              <Printer className="h-4 w-4" />
              Imprimer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
