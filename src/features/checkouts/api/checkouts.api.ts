import { supabase } from "@lib/supabaseClient";
import type { Tables, TablesInsert, TablesUpdate } from "@db-types/supabase";

export type Checkout = Tables<"check_out">;
export type AdditionalRower = Tables<"additional_rower">;

export type ActiveRowerCheckout = {
  checkOutId: number;
  boatName: string;
  timeOut: string;
  joinedAt: string | null;
  isJoined: boolean;
};

export async function getActiveRowerCheckout(
  userId: string,
): Promise<ActiveRowerCheckout | null> {
  const [ownersResult, membershipsResult] = await Promise.all([
    supabase
      .from("check_out")
      .select("check_out_id, object_id, time_out")
      .eq("user_id", userId)
      .is("owner_time_in", null)
      .order("time_out", { ascending: false }),
    supabase
      .from("additional_rower")
      .select("check_out_id, joined_at")
      .eq("additional_rower_id", userId)
      .is("time_in", null)
      .order("joined_at", { ascending: false })
      .limit(2),
  ]);

  if (ownersResult.error) {
    throw ownersResult.error;
  }

  if (membershipsResult.error) {
    throw membershipsResult.error;
  }

  if (membershipsResult.data.length > 1) {
    throw new Error(
      "You are recorded as joined to more than one active boat. Please ask a coach for help.",
    );
  }

  const membership = membershipsResult.data[0];
  const joinedCheckouts =
    membership === undefined
      ? []
      : await (async () => {
          const { data, error } = await supabase
            .from("check_out")
            .select("check_out_id, object_id, time_out")
            .eq("check_out_id", membership.check_out_id);

          if (error) {
            throw error;
          }

          return data.map((checkout) => ({
            ...checkout,
            joinedAt: membership.joined_at,
            isJoined: true,
          }));
        })();

  const candidates = [
    ...ownersResult.data.map((checkout) => ({
      ...checkout,
      joinedAt: null,
      isJoined: false,
    })),
    ...joinedCheckouts,
  ];

  if (!candidates.length) {
    return null;
  }

  const { data: boat, error: boatError } = await supabase
    .from("boat")
    .select("boat_id, name")
    .in(
      "boat_id",
      [...new Set(candidates.map((checkout) => checkout.object_id))],
    )
    .order("boat_id");

  if (boatError) {
    throw boatError;
  }

  const boatById = new Map(boat.map((item) => [item.boat_id, item.name]));
  const activeCheckout = candidates
    .filter((checkout) => boatById.has(checkout.object_id))
    .sort((first, second) => second.time_out.localeCompare(first.time_out))[0];

  if (!activeCheckout) {
    return null;
  }

  return {
    checkOutId: activeCheckout.check_out_id,
    boatName:
      boatById.get(activeCheckout.object_id) ??
      `Boat #${activeCheckout.object_id}`,
    joinedAt: activeCheckout.joinedAt,
    timeOut: activeCheckout.time_out,
    isJoined: activeCheckout.isJoined,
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
