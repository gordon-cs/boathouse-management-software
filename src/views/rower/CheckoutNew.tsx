import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import RowerCheckoutMenu from "@features/rowerCheckouts/components/RowerCheckoutMenu";
import RowerCheckoutFlow from "@features/rowerCheckouts/components/RowerCheckoutFlow";
import { useAuth } from "@/context/useAuth";
import { useActiveRowerCheckout } from "@features/checkouts/hooks/useCheckouts";
import { formatCheckoutTime } from "@features/checkouts/checkoutTime";

type NewCheckoutSession = {
  boatName: string;
  timeOut: string;
};

export default function RowerCheckoutNew() {
  const { session } = useAuth();
  const activeCheckout = useActiveRowerCheckout(session?.user.id);
  const location = useLocation();
  const navigate = useNavigate();
  const [newCheckoutSession, setNewCheckoutSession] =
    useState<NewCheckoutSession | null>(null);
  const [startCheckIn, setStartCheckIn] = useState(false);
  const shouldShowActiveCheckoutNotice = Boolean(
    (location.state as { showActiveCheckoutNotice?: boolean } | null)
      ?.showActiveCheckoutNotice,
  );

  function handleEndSession() {
    setStartCheckIn(true);
  }

  useEffect(() => {
    if (
      shouldShowActiveCheckoutNotice &&
      !activeCheckout.isPending &&
      activeCheckout.data
    ) {
      window.alert(
        "You're already in a checkout, complete this checkout before taking a new boat out",
      );
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [
    activeCheckout.data,
    activeCheckout.isPending,
    location.pathname,
    navigate,
    shouldShowActiveCheckoutNotice,
  ]);

  if (activeCheckout.isPending) {
    return (
      <main className="min-h-svh bg-muted/40 px-4 pb-8 text-left sm:px-6 lg:px-8">
        <p className="mx-auto mt-8 max-w-2xl text-sm text-muted-foreground">
          Checking your current boat...
        </p>
      </main>
    );
  }

  if (activeCheckout.error) {
    return (
      <main className="min-h-svh bg-muted/40 px-4 pb-8 text-left sm:px-6 lg:px-8">
        <p className="mx-auto mt-8 max-w-2xl text-sm text-destructive" role="alert">
          Could not load your active boat: {activeCheckout.error.message}
        </p>
      </main>
    );
  }

  const activeBoatCheckout = activeCheckout.data;
  const enjoySession = newCheckoutSession
    ? {
        boatName: newCheckoutSession.boatName,
        time: newCheckoutSession.timeOut,
        timeLabel: "Checked out at",
      }
    : activeBoatCheckout
      ? {
          boatName: activeBoatCheckout.boatName,
          time: activeBoatCheckout.isJoined
            ? activeBoatCheckout.joinedAt ?? activeBoatCheckout.timeOut
            : activeBoatCheckout.timeOut,
          timeLabel: activeBoatCheckout.isJoined
            ? "Joined at"
            : "Checked out at",
        }
      : null;

  return (
    <main className="min-h-svh bg-muted/40 px-4 pb-8 text-left sm:px-6 lg:px-8">
      <div className="mt-4 mx-auto flex w-full max-w-7xl flex-col gap-6">
        <RowerCheckoutMenu />
        {!startCheckIn && (
          <div>
            <Button asChild variant="outline">
              <Link to="/rower-checkouts">
                <ArrowLeft aria-hidden="true" />
                Back to active checkouts
              </Link>
            </Button>
          </div>
        )}
        {enjoySession && !startCheckIn ? (
          <Card className="mx-auto w-full max-w-2xl text-center">
            <CardHeader>
              <CardTitle className="text-3xl">
                Enjoy your row
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground">
                You are rowing in {enjoySession.boatName}.
              </p>
              <p className="text-sm text-muted-foreground">
                {enjoySession.timeLabel}{" "}
                {formatCheckoutTime(enjoySession.time)}
              </p>
              <Button className="w-full" onClick={handleEndSession}>
                End Session
              </Button>
            </CardContent>
          </Card>
        ) : (
          <RowerCheckoutFlow
            assetType="boat"
            onCheckout={setNewCheckoutSession}
            startCheckInOnLoad={startCheckIn}
          />
        )}
      </div>
    </main>
  );
}
