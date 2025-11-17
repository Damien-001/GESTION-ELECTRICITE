import { useState, useEffect } from "react";
import { Reading, Rate } from "@/types/meter";
import { supabaseStorage } from "@/lib/supabase-storage";
import {
  calculateConsumption,
  getRateForDate,
  formatNumber,
  formatCurrency,
} from "@/lib/calculations";
import { StatCard } from "@/components/StatCard";
import { ReadingForm } from "@/components/ReadingForm";
import { ReadingsList } from "@/components/ReadingsList";
import { ConsumptionChart } from "@/components/ConsumptionChart";
import { RateManager } from "@/components/RateManager";
import { ActivityReport } from "@/components/ActivityReport";
import { InvoiceGenerator } from "@/components/InvoiceGenerator";
import { toast } from "sonner";
import {
  Activity,
  Zap,
  DollarSign,
  TrendingUp,
} from "lucide-react";

const Index = () => {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await supabaseStorage.initializeDefaultRate();
    const [readingsData, ratesData] = await Promise.all([
      supabaseStorage.getReadings(),
      supabaseStorage.getRates(),
    ]);
    setReadings(readingsData);
    setRates(ratesData);
    setLoading(false);
  };

  const handleAddReading = async (newReading: Omit<Reading, "id" | "createdAt">) => {
    const savedReading = await supabaseStorage.saveReading(newReading);

    if (!savedReading) {
      toast.error("Erreur lors de l'enregistrement du relevé");
      return;
    }

    const updatedReadings = [...readings, savedReading];
    setReadings(updatedReadings);

    const rate = getRateForDate(rates, savedReading.date);
    const sortedReadings = [...readings].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const lastReading = sortedReadings[0];

    if (lastReading) {
      const consumption = calculateConsumption(savedReading, lastReading, rate.value);
      if (consumption) {
        toast.success(
          `Relevé enregistré ! Consommation : ${formatNumber(consumption.consumption)} kWh (${formatCurrency(consumption.amount)})`
        );
      }
    } else {
      toast.success("Premier relevé enregistré !");
    }
  };

  const handleDeleteReading = async (id: string) => {
    const success = await supabaseStorage.deleteReading(id);

    if (!success) {
      toast.error("Erreur lors de la suppression du relevé");
      return;
    }

    const updatedReadings = readings.filter((r) => r.id !== id);
    setReadings(updatedReadings);
    toast.success("Relevé supprimé");
  };

  const handleUpdateRate = async (newRate: Omit<Rate, "id">) => {
    const currentRate = rates.find((r) => !r.endDate);

    if (currentRate) {
      const endDate = new Date(Date.now() - 1).toISOString().split("T")[0];
      await supabaseStorage.updateRate(currentRate.id, endDate);
    }

    const savedRate = await supabaseStorage.saveRate(newRate);

    if (!savedRate) {
      toast.error("Erreur lors de la mise à jour du tarif");
      return;
    }

    const updatedRates = rates.map((rate) =>
      rate.id === currentRate?.id
        ? { ...rate, endDate: new Date(Date.now() - 1).toISOString().split("T")[0] }
        : rate
    );

    setRates([...updatedRates, savedRate]);
    toast.success("Tarif mis à jour");
  };

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const lastReading = sortedReadings[0] || null;
  const previousReading = sortedReadings[1] || null;

  const currentRate = rates.find((r) => !r.endDate) || rates[rates.length - 1];

  const lastConsumption = lastReading && previousReading
    ? calculateConsumption(lastReading, previousReading, currentRate?.value || 200)
    : null;

  const averageConsumption =
    readings.length >= 2
      ? readings.reduce((sum, reading, index) => {
          if (index === 0) return sum;
          const prev = sortedReadings.find(
            (r) => new Date(r.date) < new Date(reading.date)
          );
          if (!prev) return sum;
          const rate = getRateForDate(rates, reading.date);
          const consumption = calculateConsumption(reading, prev, rate.value);
          return sum + (consumption?.consumption || 0);
        }, 0) /
        (readings.length - 1)
      : 0;

  const totalAmount = readings.reduce((sum, reading, index) => {
    if (index === 0) return sum;
    const prev = sortedReadings.find(
      (r) => new Date(r.date) < new Date(reading.date)
    );
    if (!prev) return sum;
    const rate = getRateForDate(rates, reading.date);
    const consumption = calculateConsumption(reading, prev, rate.value);
    return sum + (consumption?.amount || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card shadow-soft">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-electric shadow-glow">
              <Zap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Gestion Compteur Électrique
              </h1>
              <p className="text-muted-foreground">
                Suivez votre consommation et vos relevés
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Dernier indice"
            value={lastReading ? formatNumber(lastReading.index) + " kWh" : "—"}
            subtitle={
              lastReading
                ? new Date(lastReading.date).toLocaleDateString("fr-FR")
                : "Aucun relevé"
            }
            icon={Activity}
          />
          <StatCard
            title="Dernière consommation"
            value={
              lastConsumption
                ? formatNumber(lastConsumption.consumption) + " kWh"
                : "—"
            }
            subtitle={
              lastConsumption
                ? `${lastConsumption.days} jours`
                : "Ajoutez un relevé"
            }
            icon={TrendingUp}
          />
          <StatCard
            title="Dernier montant"
            value={lastConsumption ? formatCurrency(lastConsumption.amount) : "—"}
            subtitle={
              lastConsumption
                ? `${formatNumber(lastConsumption.dailyAverage)} kWh/jour`
                : ""
            }
            icon={DollarSign}
          />
          <StatCard
            title="Moyenne mensuelle"
            value={
              averageConsumption > 0
                ? formatNumber(averageConsumption) + " kWh"
                : "—"
            }
            subtitle={
              totalAmount > 0
                ? `Total : ${formatCurrency(totalAmount)}`
                : "Pas assez de données"
            }
            icon={Zap}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          <div className="lg:col-span-2">
            <ReadingForm lastReading={lastReading} onSubmit={handleAddReading} />
          </div>
          <div>
            {currentRate && (
              <RateManager
                currentRate={currentRate}
                onUpdateRate={handleUpdateRate}
              />
            )}
          </div>
        </div>

        <div className="mb-8">
          <ConsumptionChart readings={readings} rates={rates} />
        </div>

        <div className="mb-6 flex justify-end">
            <ActivityReport readings={readings} rates={rates} />
            <InvoiceGenerator readings={readings} rates={rates} />
          </div>

        <div>
          <ReadingsList
            readings={readings}
            rates={rates}
            onDelete={handleDeleteReading}
          />
        </div>
      </main>

      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          Application de gestion de compteur électrique • Vos données sont sauvegardées de manière sécurisée
        </div>
      </footer>
    </div>
  );
};

export default Index;
