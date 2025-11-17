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
import { FileText, Download } from "lucide-react";
import { Document, Page, Text, View, StyleSheet, pdf } from "@react-pdf/renderer";

interface InvoiceGeneratorProps {
  readings: Reading[];
  rates: Rate[];
}

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 9,
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 15,
    paddingBottom: 10,
    borderBottom: "2px solid #2563eb",
  },
  logo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  companyInfo: {
    fontSize: 8,
    color: "#64748b",
    marginBottom: 2,
    lineHeight: 1.3,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 15,
    textAlign: "center",
    color: "#0f172a",
    letterSpacing: 1,
    backgroundColor: "#f1f5f9",
    padding: 8,
    borderRadius: 6,
  },
  section: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: "#f8fafc",
    borderRadius: 6,
    border: "1px solid #e2e8f0",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#1e40af",
    borderBottom: "1.5px solid #3b82f6",
    paddingBottom: 4,
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: "row",
    marginBottom: 5,
    paddingVertical: 2,
  },
  label: {
    width: "45%",
    color: "#475569",
    fontSize: 9,
  },
  value: {
    width: "55%",
    fontWeight: "bold",
    color: "#0f172a",
    fontSize: 9,
  },
  table: {
    marginTop: 8,
    border: "1px solid #cbd5e1",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2563eb",
    padding: 8,
    fontWeight: "bold",
    color: "#ffffff",
  },
  tableRow: {
    flexDirection: "row",
    padding: 6,
    borderBottom: "1px solid #e2e8f0",
    backgroundColor: "#ffffff",
  },
  tableCol1: {
    width: "25%",
    fontSize: 9,
  },
  tableCol2: {
    width: "20%",
    fontSize: 9,
  },
  tableCol3: {
    width: "20%",
    fontSize: 9,
  },
  tableCol4: {
    width: "20%",
    fontSize: 9,
  },
  tableCol5: {
    width: "15%",
    textAlign: "right",
    fontSize: 9,
    fontWeight: "bold",
  },
  summary: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
    border: "1.5px solid #cbd5e1",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    paddingVertical: 2,
  },
  summaryLabel: {
    fontSize: 10,
    color: "#475569",
  },
  summaryValue: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0f172a",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTop: "2px solid #2563eb",
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e40af",
    letterSpacing: 0.3,
  },
  totalValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#2563eb",
  },
  footer: {
    position: "absolute",
    bottom: 25,
    left: 30,
    right: 30,
    textAlign: "center",
    fontSize: 7,
    color: "#94a3b8",
    paddingTop: 8,
    borderTop: "1.5px solid #e2e8f0",
    lineHeight: 1.4,
  },
});

export const InvoiceGenerator = ({ readings, rates }: InvoiceGeneratorProps) => {
  const [open, setOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [generating, setGenerating] = useState(false);

  const generateInvoice = async () => {
    if (!selectedMonth) return;

    setGenerating(true);

    const [year, month] = selectedMonth.split("-");
    const startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endOfMonth = new Date(parseInt(year), parseInt(month), 0);

    const sortedReadings = [...readings].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const monthReadings = sortedReadings.filter((reading) => {
      const readingDate = new Date(reading.date);
      return readingDate >= startOfMonth && readingDate <= endOfMonth;
    });

    const invoiceData = monthReadings
      .map((reading) => {
        // Trouver le relevé immédiatement précédent (le dernier relevé avant celui-ci)
        const previousReading = sortedReadings
          .filter((r) => new Date(r.date).getTime() < new Date(reading.date).getTime())
          .pop();
        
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

    const totalConsumption = invoiceData.reduce(
      (sum, data) => sum + (data?.consumption?.consumption || 0),
      0
    );

    const totalAmount = invoiceData.reduce(
      (sum, data) => sum + (data?.consumption?.amount || 0),
      0
    );

    // Relevé de début de période (dernier relevé avant le mois)
    const startReading = monthReadings.length > 0 
      ? sortedReadings
          .filter((r) => new Date(r.date).getTime() < new Date(monthReadings[0].date).getTime())
          .pop()
      : null;

    // Relevé de fin de période (dernier relevé du mois)
    const endReading = monthReadings.length > 0 
      ? monthReadings[monthReadings.length - 1]
      : null;

    const startMonthIndex = startReading?.index || 0;
    const endMonthIndex = endReading?.index || 0;

    // Dates réelles de la période de facturation
    const billingStartDate = startReading ? new Date(startReading.date) : startOfMonth;
    const billingEndDate = endReading ? new Date(endReading.date) : endOfMonth;

    const InvoiceDocument = (
      <Document>
        <Page size="A4" style={styles.page}>
          <View style={styles.header}>
            <Text style={styles.logo}>EnergyTracker</Text>
            <Text style={styles.companyInfo}>Gestion de consommation électrique</Text>
            <Text style={styles.companyInfo}>www.energytracker.com</Text>
          </View>

          <Text style={styles.title}>
            FACTURE - {new Date(startOfMonth).toLocaleDateString("fr-FR", { 
              month: "long", 
              year: "numeric" 
            }).toUpperCase()}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informations de période</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Période de facturation:</Text>
              <Text style={styles.value}>
                {billingStartDate.toLocaleDateString("fr-FR")} - {billingEndDate.toLocaleDateString("fr-FR")}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Date d'émission:</Text>
              <Text style={styles.value}>{new Date().toLocaleDateString("fr-FR")}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Nombre de relevés:</Text>
              <Text style={styles.value}>{monthReadings.length}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Index début de mois:</Text>
              <Text style={styles.value}>{formatNumber(startMonthIndex)} kWh</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Index fin de mois:</Text>
              <Text style={styles.value}>{formatNumber(endMonthIndex)} kWh</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Détail des consommations</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableCol1}>Date</Text>
                <Text style={styles.tableCol2}>Index (kWh)</Text>
                <Text style={styles.tableCol3}>Consommation</Text>
                <Text style={styles.tableCol4}>Tarif (F/kWh)</Text>
                <Text style={styles.tableCol5}>Montant</Text>
              </View>
              {invoiceData.map((data, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.tableCol1}>
                    {new Date(data?.reading.date).toLocaleDateString("fr-FR")}
                  </Text>
                  <Text style={styles.tableCol2}>
                    {formatNumber(data?.reading.index)}
                  </Text>
                  <Text style={styles.tableCol3}>
                    {formatNumber(data?.consumption?.consumption || 0)} kWh
                  </Text>
                  <Text style={styles.tableCol4}>{data?.rate} F</Text>
                  <Text style={styles.tableCol5}>
                    {formatCurrency(data?.consumption?.amount || 0)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Consommation totale:</Text>
              <Text style={styles.summaryValue}>{formatNumber(totalConsumption)} kWh</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Consommation moyenne par jour:</Text>
              <Text style={styles.summaryValue}>
                {formatNumber(totalConsumption / 30)} kWh/jour
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>MONTANT TOTAL:</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
            </View>
          </View>

          <Text style={styles.footer}>
            Facture générée automatiquement le {new Date().toLocaleDateString("fr-FR")} à {new Date().toLocaleTimeString("fr-FR")}
            {"\n"}
            Merci de votre confiance
          </Text>
        </Page>
      </Document>
    );

    try {
      const blob = await pdf(InvoiceDocument).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `facture_${selectedMonth}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" className="gap-2">
          <FileText className="h-4 w-4" />
          Générer une facture PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Générer une facture mensuelle</DialogTitle>
          <DialogDescription>
            Sélectionnez un mois pour générer la facture en PDF
          </DialogDescription>
        </DialogHeader>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sélectionner le mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="month">Mois de facturation</Label>
                <Input
                  id="month"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
              <Button
                onClick={generateInvoice}
                disabled={!selectedMonth || generating}
                className="w-full gap-2"
              >
                <Download className="h-4 w-4" />
                {generating ? "Génération en cours..." : "Télécharger la facture PDF"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};
