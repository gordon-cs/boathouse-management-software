import { supabase } from "@lib/supabaseClient";
import type { Tables, TablesInsert, TablesUpdate } from "@db-types/supabase";

export type Erg = Tables<"ergs">;

export function parseErgType(value: string): Erg["type"] {
  if (value === "ski_erg" || value === "row_erg" || value === "bike_erg") {
    return value;
  }

  return null;
}

export async function getErgs(): Promise<Erg[]> {
  const { data, error } = await supabase.from("ergs").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function createErg(erg: TablesInsert<"ergs">): Promise<Erg> {
  const { data: repairableObject, error: repairableObjectError } =
    await supabase
      .from("repairable_object")
      .insert({ type: "erg" })
      .select("object_id")
      .single();

  if (repairableObjectError) {
    throw repairableObjectError;
  }

  const { data, error } = await supabase
    .from("ergs")
    .insert({ ...erg, erg_id: repairableObject.object_id })
    .select()
    .single();

  if (error) {
    const { error: cleanupError } = await supabase
      .from("repairable_object")
      .delete()
      .eq("object_id", repairableObject.object_id);

    if (cleanupError) {
      throw new Error(
        `Could not create erg: ${error.message}. Could not clean up its repairable object: ${cleanupError.message}`,
      );
    }

    throw error;
  }

  return data;
}

export async function updateErg({
  ergId,
  updates,
}: {
  ergId: number;
  updates: TablesUpdate<"ergs">;
}): Promise<Erg> {
  const { data, error } = await supabase
    .from("ergs")
    .update(updates)
    .eq("erg_id", ergId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function retireErg(ergId: number): Promise<Erg> {
  return updateErg({ ergId, updates: { is_retired: true } });
}
