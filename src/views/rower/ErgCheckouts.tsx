import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/useAuth";
import { formatCheckoutTime } from "@features/checkouts/checkoutTime";
import { useCheckouts } from "@features/checkouts/hooks/useCheckouts";
import { useErgs } from "@features/ergs/hooks/useErgs";
import { useActiveCheckoutsRealtime } from "@features/rowerCheckouts/hooks/useActiveCheckoutsRealtime";
import RowerCheckoutFlow from "@features/rowerCheckouts/components/RowerCheckoutFlow";
import RowerCheckoutMenu from "@features/rowerCheckouts/components/RowerCheckoutMenu";

export default function RowerErgCheckouts() {
  const { session, loading: authIsLoading } = useAuth();
  const ergs = useErgs();
  const checkouts = useCheckouts();
  const [isEndingSession, setIsEndingSession] = useState(false);

  useActiveCheckoutsRealtime();

  if (authIsLoading || ergs.isPending || checkouts.isPending) {
    return <p className="p-6 text-sm text-muted-foreground">Loading erg sessions...</p>;
  }

  const error = ergs.error ?? checkouts.error;
  if (error) {
    return (
      <p className="p-6 text-sm text-destructive" role="alert">
        Could not load erg sessions: {error.message}
      </p>
    );
  }

  const ergById = new Map((ergs.data ?? []).map((erg) => [erg.erg_id, erg]));
  const activeCheckout = (checkouts.data ?? [])
    .filter(
      (checkout) =>
        ergById.has(checkout.object_id) &&
        checkout.user_id === session?.user.id &&
        checkout.time_in === null,
    )
    .sort((first, second) => second.time_out.localeCompare(first.time_out))[0];
  const activeErg = activeCheckout
    ? ergById.get(activeCheckout.object_id)
    : undefined;

  return (
    <main className="min-h-svh bg-muted/40 px-4 pb-8 text-left sm:px-6 lg:px-8">
      <div className="mx-auto mt-4 flex w-full max-w-7xl flex-col gap-6">
        <RowerCheckoutMenu />
        {isEndingSession && activeCheckout ? (
          <RowerCheckoutFlow
            assetType="erg"
            onCheckInComplete={() => setIsEndingSession(false)}
            startCheckInOnLoad
          />
        ) : activeCheckout ? (
          <section className="mx-auto w-full max-w-2xl space-y-6">
            <header className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Your erg session is active
              </p>
              <h1 className="!text-baby-blue text-3xl font-semibold tracking-tight">
                Enjoy your session
              </h1>
              <p className="text-sm text-muted-foreground">
                Your checkout stays active until you finish the session and
                complete the return report.
              </p>
            </header>
            <Card>
              <CardHeader>
                <CardTitle>
                  {activeErg
                    ? `${activeErg.number} — ${activeErg.name?.trim() || "Unnamed erg"}`
                    : "Erg details unavailable"}
                </CardTitle>
                <CardDescription>
                  Checked out at{" "}
                  <strong>{formatCheckoutTime(activeCheckout.time_out)}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => setIsEndingSession(true)}
                >
                  End session
                </Button>
              </CardContent>
            </Card>
          </section>
        ) : (
          <RowerCheckoutFlow assetType="erg" />
        )}
      </div>
    </main>
  );
}
