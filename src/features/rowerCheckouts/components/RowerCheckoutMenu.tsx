import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/useAuth";
import {
  useAdditionalRowers,
  useCheckouts,
} from "@features/checkouts/hooks/useCheckouts";
import { useErgs } from "@features/ergs/hooks/useErgs";

const checkoutViews = [
  { label: "Boat checkout", path: "/rower-checkouts" },
  { label: "Erg checkout", path: "/rower-erg-checkouts" },
];

export default function RowerCheckoutMenu() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const checkouts = useCheckouts();
  const additionalRowers = useAdditionalRowers();
  const ergs = useErgs();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const isLoadingCheckoutStatus =
    checkouts.isPending || additionalRowers.isPending || ergs.isPending;
  const checkoutStatusError =
    checkouts.error ?? additionalRowers.error ?? ergs.error;
  const userId = session?.user.id;
  const ergIds = new Set((ergs.data ?? []).map((erg) => erg.erg_id));
  const openAdditionalCheckoutIds = new Set(
    (additionalRowers.data ?? [])
      .filter(
        (rower) =>
          rower.additional_rower_id === userId && rower.time_in === null,
      )
      .map((rower) => rower.check_out_id),
  );
  const hasOpenCheckout = (checkouts.data ?? []).some(
    (checkout) =>
      ((checkout.user_id === userId &&
        (checkout.owner_time_in == null ||
          (ergIds.has(checkout.object_id) && checkout.time_in === null))) ||
        openAdditionalCheckoutIds.has(checkout.check_out_id)),
  );
  const isLogoutBlocked =
    isLoadingCheckoutStatus || Boolean(checkoutStatusError) || hasOpenCheckout;

  async function handleLogout() {
    if (isLoadingCheckoutStatus || checkoutStatusError) {
      setLogoutError("Cannot verify checkout status. Please try again.");
      return;
    }

    if (hasOpenCheckout) {
      setLogoutError("Check in your active checkout before logging out.");
      return;
    }

    setLogoutError(null);
    setIsSigningOut(true);

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Could not log out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="relative flex justify-end">
      <Button
        aria-controls="rower-checkout-menu"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close checkout menu" : "Open checkout menu"}
        className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white"
        onClick={() => setIsOpen((open) => !open)}
        disabled={isSigningOut}
        size="icon"
        variant="outline"
      >
        {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </Button>
      <nav
        aria-label="Rower checkout views"
        className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border bg-popover p-1 shadow-lg"
        hidden={!isOpen}
        id="rower-checkout-menu"
      >
        {checkoutViews.map(({ label, path }) => (
          <NavLink
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm ${
                isActive
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-foreground hover:bg-accent"
              }`
            }
            key={path}
            onClick={() => setIsOpen(false)}
            to={path}
          >
            {label}
          </NavLink>
        ))}
        <div className="my-1 border-t" />
        <Button
          className="w-full justify-start"
          disabled={isSigningOut || isLogoutBlocked}
          onClick={() => void handleLogout()}
          variant="ghost"
        >
          <LogOut aria-hidden="true" />
          {isSigningOut ? "Logging out..." : "Log out"}
        </Button>
        {hasOpenCheckout && (
          <p className="px-3 py-2 text-sm text-muted-foreground">
            Check in your active checkout before logging out.
          </p>
        )}
        {isLoadingCheckoutStatus && (
          <p className="px-3 py-2 text-sm text-muted-foreground">
            Checking your checkout status...
          </p>
        )}
        {checkoutStatusError && (
          <p className="px-3 py-2 text-sm text-destructive" role="alert">
            Could not verify checkout status: {checkoutStatusError.message}
          </p>
        )}
        {logoutError && (
          <p className="px-3 py-2 text-sm text-destructive" role="alert">
            Could not log out: {logoutError}
          </p>
        )}
      </nav>
    </div>
  );
}
