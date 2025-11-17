import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Reading } from "@/types/meter";
import { validateReading } from "@/lib/calculations";
import { toast } from "sonner";
import { Zap } from "lucide-react";

interface ReadingFormProps {
  lastReading: Reading | null;
  onSubmit: (reading: Omit<Reading, "id" | "createdAt">) => void;
}

export const ReadingForm = ({ lastReading, onSubmit }: ReadingFormProps) => {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [index, setIndex] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const indexValue = parseFloat(index);
    if (isNaN(indexValue)) {
      toast.error("Veuillez entrer un indice valide");
      return;
    }

    const validation = validateReading(indexValue, date, lastReading);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    onSubmit({
      date,
      index: indexValue,
      notes: notes.trim() || undefined,
    });

    setIndex("");
    setNotes("");
    setDate(today);
  };

  return (
    <Card className="bg-gradient-card shadow-medium animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-electric">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <CardTitle>Nouveau relevé</CardTitle>
            <CardDescription>
              Enregistrez l'indice actuel de votre compteur
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date du relevé</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              max={today}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="index">
              Indice (kWh)
              {lastReading && (
                <span className="text-muted-foreground text-sm ml-2">
                  Dernier : {lastReading.index.toFixed(1)}
                </span>
              )}
            </Label>
            <Input
              id="index"
              type="number"
              step="0.1"
              value={index}
              onChange={(e) => setIndex(e.target.value)}
              placeholder="00000.0"
              required
              min="0"
              max="99999.9"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Remarques éventuelles..."
              rows={2}
            />
          </div>

          <Button type="submit" className="w-full">
            Enregistrer le relevé
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
