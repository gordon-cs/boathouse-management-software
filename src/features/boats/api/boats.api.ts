import { supabase } from "@lib/supabaseClient";
import type { Tables, TablesInsert, TablesUpdate } from "@db-types/supabase";

export type Boat = Tables<"boat">;
export type AvailableBoat = Tables<"available_boats">;

export async function getBoats(): Promise<Boat[]> {
  const { data, error } = await supabase.from("boat").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function getAvailableBoats(): Promise<AvailableBoat[]> {
  const { data, error } = await supabase.from("available_boats").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function createBoat(boat: TablesInsert<"boat">): Promise<Boat> {
  const { data: repairableObject, error: repairableObjectError } = await supabase
    .from("repairable_object")
    .insert({ type: "boat" })
    .select("object_id")
    .single();

  if (repairableObjectError) {
    throw repairableObjectError;
  }

  const { data, error } = await supabase
    .from("boat")
    .insert({ ...boat, boat_id: repairableObject.object_id })
    .select()
    .single();

  if (error) {
    const { error: cleanupError } = await supabase
      .from("repairable_object")
      .delete()
      .eq("object_id", repairableObject.object_id);

    if (cleanupError) {
      throw new Error(
        `Could not create boat: ${error.message}. Could not clean up its repairable object: ${cleanupError.message}`,
      );
    }

    throw error;
  }

  return data;
}

export async function updateBoat({
  boatId,
  updates,
}: {
  boatId: number;
  updates: TablesUpdate<"boat">;
}): Promise<Boat> {
  const { data, error } = await supabase
    .from("boat")
    .update(updates)
    .eq("boat_id", boatId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function retireBoat(boatId: number): Promise<Boat> {
  const { data, error } = await supabase
    .from("boat")
    .update({ is_manually_retired: true })
    .eq("boat_id", boatId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
