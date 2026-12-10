import { supabase } from "@lib/supabaseClient";
import type { Tables, TablesInsert, TablesUpdate } from "@db-types/supabase";

export type Repair = Tables<"repair">;

export async function getRepairs(): Promise<Repair[]> {
  const { data, error } = await supabase.from("repair").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function createRepair(repair: TablesInsert<"repair">): Promise<Repair> {
  const { data, error } = await supabase
    .from("repair")
    .insert(repair)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function saveCheckoutReturnReport({
  checkOutId,
  objectId,
  userId,
  date,
  report,
}: {
  checkOutId: number;
  objectId: number;
  userId: string;
  date: string;
  report: string;
}): Promise<Repair> {
  const repairType = "Rower return report";
  const { data: existingRepair, error: lookupError } = await supabase
    .from("repair")
    .select()
    .eq("check_out_id", checkOutId)
    .eq("user_id", userId)
    .eq("repair_type", repairType)
    .order("repair_id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lookupError) {
    throw lookupError;
  }

  if (existingRepair) {
    return existingRepair;
  }

  return createRepair({
    object_id: objectId,
    check_out_id: checkOutId,
    user_id: userId,
    repair_type: repairType,
    date,
    status: "to_do",
    is_usable: false,
    data: report,
  });
}

export async function updateRepair({
  repairId,
  updates,
}: {
  repairId: number;
  updates: TablesUpdate<"repair">;
}): Promise<Repair> {
  const { data: updatedRepair, error } = await supabase
    .from("repair")
    .update(updates)
    .eq("repair_id", repairId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  if (
    updates.is_usable !== undefined &&
    updatedRepair.is_usable !== updates.is_usable
  ) {
    throw new Error("The repair's rowable status was not saved.");
  }

  return updatedRepair;
}

