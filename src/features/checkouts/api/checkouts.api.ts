import { supabase } from "@lib/supabaseClient";
import type { Tables, TablesInsert, TablesUpdate } from "@db-types/supabase";

export type Checkout = Tables<"check_out">;
export type AdditionalRower = Tables<"additional_rower">;

export type ActiveAdditionalRowerCheckout = {
  checkOutId: number;
  boatName: string;
  joinedAt: string;
  timeOut: string;
};

export async function getActiveAdditionalRowerCheckout(
  userId: string,
): Promise<ActiveAdditionalRowerCheckout | null> {
  const { data: memberships, error: membershipError } = await supabase
    .from("additional_rower")
    .select("check_out_id, joined_at")
    .eq("additional_rower_id", userId)
    .is("time_in", null)
    .order("joined_at", { ascending: true })
    .limit(2);

  if (membershipError) {
    throw membershipError;
  }

  if (memberships.length > 1) {
    throw new Error(
      "You are recorded as joined to more than one active boat. Please ask a coach for help.",
    );
  }

  const membership = memberships[0];
  if (!membership) {
    return null;
  }

  const { data: checkout, error: checkoutError } = await supabase
    .from("check_out")
    .select("object_id, time_out")
    .eq("check_out_id", membership.check_out_id)
    .single();

  if (checkoutError) {
    throw checkoutError;
  }

  const { data: boat, error: boatError } = await supabase
    .from("boat")
    .select("name")
    .eq("boat_id", checkout.object_id)
    .maybeSingle();

  if (boatError) {
    throw boatError;
  }

  return {
    checkOutId: membership.check_out_id,
    boatName: boat?.name ?? `Boat #${checkout.object_id}`,
    joinedAt: membership.joined_at,
    timeOut: checkout.time_out,
  };
}

export async function getCheckouts(): Promise<Checkout[]> {
  const { data, error } = await supabase.from("check_out").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function getAdditionalRowers(): Promise<AdditionalRower[]> {
  const { data, error } = await supabase.from("additional_rower").select();

  if (error) {
    throw error;
  }

  return data;
}

export async function createCheckout(
  checkout: TablesInsert<"check_out">,
): Promise<Checkout> {
  const { data, error } = await supabase
    .from("check_out")
    .insert(checkout)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateCheckout({
  checkOutId,
  updates,
}: {
  checkOutId: number;
  updates: TablesUpdate<"check_out">;
}): Promise<Checkout> {
  const { data, error } = await supabase
    .from("check_out")
    .update(updates)
    .eq("check_out_id", checkOutId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function returnCheckoutToRacks({
  checkOutId,
  timeIn,
}: {
  checkOutId: number;
  timeIn: string;
}): Promise<boolean> {
  const { data, error } = await supabase
    .from("check_out")
    .update({ time_in: timeIn })
    .eq("check_out_id", checkOutId)
    .is("time_in", null)
    .select("check_out_id")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data !== null;
}

export async function createAdditionalRower(
  additionalRower: TablesInsert<"additional_rower">,
): Promise<AdditionalRower> {
  const { data, error } = await supabase
    .from("additional_rower")
    .insert(additionalRower)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateAdditionalRower({
  checkOutId,
  additionalRowerId,
  updates,
}: {
  checkOutId: number;
  additionalRowerId: string;
  updates: TablesUpdate<"additional_rower">;
}): Promise<AdditionalRower> {
  const { data, error } = await supabase
    .from("additional_rower")
    .update(updates)
    .eq("check_out_id", checkOutId)
    .eq("additional_rower_id", additionalRowerId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteAdditionalRower({
  checkOutId,
  additionalRowerId,
}: {
  checkOutId: number;
  additionalRowerId: string;
}): Promise<void> {
  const { error } = await supabase
    .from("additional_rower")
    .delete()
    .eq("check_out_id", checkOutId)
    .eq("additional_rower_id", additionalRowerId);

  if (error) {
    throw error;
  }
}
