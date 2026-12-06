import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActiveCheckouts } from "../hooks/useActiveCheckouts";
import BoatCheckoutCard from "./BoatCheckoutCard";
import { useAuth } from "@/context/useAuth";
import {
  useActiveRowerCheckout,
  useCreateAdditionalRower,
} from "@features/checkouts/hooks/useCheckouts";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CheckoutCatalog() {
  const { session } = useAuth();
  const createAdditionalRower = useCreateAdditionalRower();
  const navigate = useNavigate();
  const activeCheckout = useActiveRowerCheckout(session?.user.id);
  const [joiningCheckoutId, setJoiningCheckoutId] = useState<number | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const {
    data: activeCheckouts,
    isPending,
    error,
  } = useActiveCheckouts();

  if (isPending) {
    return (
      <p className="text-sm text-muted-foreground">
        Loading current checkouts...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Could not load current checkouts: {error.message}
      </p>
    );
  }

  if (activeCheckout.isPending) {
    return (
      <p className="text-sm text-muted-foreground">
        Checking your current boat...
      </p>
    );
  }

  if (activeCheckout.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Could not check whether you are already in a boat:{" "}
        {activeCheckout.error.message}
      </p>
    );
  }

  function goToActiveCheckout() {
    navigate("/rower-checkouts/new", {
      state: { showActiveCheckoutNotice: true },
    });
  }

  async function handleJoin(checkoutId: number) {
    if (activeCheckout.data) {
      goToActiveCheckout();
      return;
    }

    if (!session?.user.id) {
      setJoinError("Sign in to join this checkout.");
      return;
    }

    setJoiningCheckoutId(checkoutId);
    setJoinError(null);

    try {
      await createAdditionalRower.mutateAsync({
        check_out_id: checkoutId,
        additional_rower_id: session.user.id,
      });
      navigate(
        "/rower-checkouts/new",
      );
    } catch (joinError) {
      setJoinError(
        joinError instanceof Error &&
          "code" in joinError &&
          joinError.code === "23505"
          ? "You are already joined to another boat."
          : joinError instanceof Error
            ? joinError.message
            : "Could not join this checkout.",
      );
    } finally {
      setJoiningCheckoutId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="!text-baby-blue text-2xl font-semibold tracking-tight">
            Boat Checkout
          </h1>
          <p className="text-sm text-muted-foreground">
            Join a boat with an open seat or check out a new boat
          </p>
        </div>
        {activeCheckout.data && (
          <Button onClick={() => navigate("/rower-checkouts/new")}>
            <ArrowRight aria-hidden="true" />
            Resume your row
          </Button>
        )}
      </header>

      {joinError && (
        <p className="text-sm text-destructive" role="alert">
          {joinError}
        </p>
      )}
      {activeCheckout.data && (
        <p className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
          You are currently in {activeCheckout.data.boatName}. Complete this
          checkout before taking another boat out.
        </p>
      )}

      <h2 className="text-lg font-semibold tracking-tight">Active checkouts</h2>
      <section
        aria-label="Currently checked-out boats"
        className="max-h-[min(68svh,56rem)] min-h-64 space-y-4 overflow-y-auto pr-2"
      >
        {activeCheckouts?.length ? (
          activeCheckouts.map((checkout) => (
            <BoatCheckoutCard
              key={checkout.check_out_id}
              boat={checkout.boat}
              boatId={checkout.boatId}
              checkoutId={checkout.check_out_id}
              rowers={checkout.rowers}
              currentUserId={session?.user.id ?? null}
              isJoining={joiningCheckoutId === checkout.check_out_id}
              canJoin={checkout.owner_time_in == null}
              onJoin={handleJoin}
            />
          ))
        ) : (
          <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed bg-card px-6 text-center">
            <div className="space-y-2">
              <h2 className="font-medium">
                No boats are checked out
              </h2>

              <p className="text-sm text-muted-foreground">
                New checkouts will appear here.
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="flex justify-end border-t pt-5">
        <Button
          onClick={() =>
            activeCheckout.data
              ? goToActiveCheckout()
              : navigate("/rower-checkouts/new")
          }
        >
          <Plus className="mr-2 h-4 w-4" />
          Create new checkout
        </Button>
      </div>
    </div>
  );
}
