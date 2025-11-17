import { supabase } from "@/integrations/supabase/client";
import { Reading, Rate } from "@/types/meter";

export const supabaseStorage = {
  getReadings: async (): Promise<Reading[]> => {
    const { data, error } = await supabase
      .from("readings")
      .select("*")
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching readings:", error);
      return [];
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      date: row.date,
      index: parseFloat(row.index),
      notes: row.notes || undefined,
      createdAt: row.created_at,
      modifiedAt: row.modified_at || undefined,
    }));
  },

  saveReading: async (reading: Omit<Reading, "id" | "createdAt">): Promise<Reading | null> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not authenticated");
      return null;
    }

    const { data, error } = await supabase
      .from("readings")
      .insert({
        date: reading.date,
        index: reading.index,
        notes: reading.notes || null,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving reading:", error);
      return null;
    }

    return {
      id: data.id,
      date: data.date,
      index: parseFloat((data as any).index),
      notes: data.notes || undefined,
      createdAt: (data as any).created_at,
      modifiedAt: (data as any).modified_at || undefined,
    };
  },

  deleteReading: async (id: string): Promise<boolean> => {
    const { error } = await supabase
      .from("readings")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting reading:", error);
      return false;
    }

    return true;
  },

  getRates: async (): Promise<Rate[]> => {
    const { data, error } = await supabase
      .from("rates")
      .select("*")
      .order("start_date", { ascending: false });

    if (error) {
      console.error("Error fetching rates:", error);
      return [];
    }

    return (data || []).map((row: any) => ({
      id: row.id,
      value: parseFloat(row.value),
      startDate: row.start_date,
      endDate: row.end_date || undefined,
      reason: row.reason || undefined,
    }));
  },

  saveRate: async (rate: Omit<Rate, "id">): Promise<Rate | null> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not authenticated");
      return null;
    }

    const { data, error } = await supabase
      .from("rates")
      .insert({
        value: rate.value,
        start_date: rate.startDate,
        end_date: rate.endDate || null,
        reason: rate.reason || null,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving rate:", error);
      return null;
    }

    return {
      id: data.id,
      value: parseFloat((data as any).value),
      startDate: (data as any).start_date,
      endDate: (data as any).end_date || undefined,
      reason: data.reason || undefined,
    };
  },

  updateRate: async (id: string, endDate: string): Promise<boolean> => {
    const { error } = await supabase
      .from("rates")
      .update({ end_date: endDate })
      .eq("id", id);

    if (error) {
      console.error("Error updating rate:", error);
      return false;
    }

    return true;
  },

  initializeDefaultRate: async (): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data: existingRates } = await supabase
      .from("rates")
      .select("id")
      .limit(1);

    if (!existingRates || existingRates.length === 0) {
      await supabase.from("rates").insert({
        value: 200,
        start_date: new Date().toISOString().split("T")[0],
        reason: "Tarif initial",
        user_id: user.id,
      });
    }
  },
};
