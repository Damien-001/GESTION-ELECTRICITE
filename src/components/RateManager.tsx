import { useState } from "react";
import { Rate } from "@/types/meter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { DollarSign, Edit } from "lucide-react";
import { formatCurrency } from "@/lib/calculations";

interface RateManagerProps {
  currentRate: Rate;
  onUpdateRate: (newRate: Omit<Rate, "id">) => void;
}

export const RateManager = ({ currentRate, onUpdateRate }: RateManagerProps) => {
  const [open, setOpen] = useState(false);
  const [newRateValue, setNewRateValue] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const value = parseFloat(newRateValue);
    if (isNaN(value) || value <= 0) {
      toast.error("Veuillez entrer un tarif valide");
      return;
    }

    onUpdateRate({
      value,
      startDate,
      reason: reason.trim() || undefined,
    });

    setOpen(false);
    setNewRateValue("");
    setReason("");
  };

  return (
    <Card className="bg-gradient-card shadow-medium animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-secondary">
              <DollarSign className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <CardTitle>Tarif actuel</CardTitle>
              <CardDescription>
                Prix du kilowatt-heure (kWh)
              </CardDescription>
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier le tarif</DialogTitle>
                <DialogDescription>
                  Définissez un nouveau prix pour le kWh
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rate">Nouveau tarif (F/kWh)</Label>
                  <Input
                    id="rate"
                    type="number"
                    step="1"
                    value={newRateValue}
                    onChange={(e) => setNewRateValue(e.target.value)}
                    placeholder="200"
                    required
                    min="1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate">Date d'application</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Motif (optionnel)</Label>
                  <Input
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Ex: Augmentation annuelle"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Appliquer le nouveau tarif
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-3xl font-bold text-primary">
            {formatCurrency(currentRate.value)}/kWh
          </div>
          <div className="text-sm text-muted-foreground">
            En vigueur depuis le{" "}
            {new Date(currentRate.startDate).toLocaleDateString("fr-FR")}
          </div>
          {currentRate.reason && (
            <div className="text-sm text-muted-foreground italic">
              {currentRate.reason}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
