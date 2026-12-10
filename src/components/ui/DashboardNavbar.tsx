
import { useState } from "react";
import type { ComponentProps } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Dumbbell,
  Ship,
  Users,
  Wrench,
  LogOut,
  ClipboardList
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabaseClient";

const navItems = [
  { label: "Boats", path: "/boats", icon: Ship },
  { label: "Ergs", path: "/ergs", icon: Dumbbell },
  { label: "Checkouts", path: "/checkouts", icon: ClipboardList },
  { label: "Rowers", path: "/rowers", icon: Users },
  { label: "Repairs", path: "/repairs", icon: Wrench },
];

export default function DashboardNavbar({
  className,
  ...props
}: ComponentProps<"header">) {
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    setLogoutError(null);
    setIsSigningOut(true);

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not sign out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header
      {...props}
      className={cn("flex w-full items-center gap-2 border-b px-4 py-3", className)}
    >
      <nav
        className="flex items-center gap-2"
        aria-label="Dashboard navigation"
      >
        {navItems.map(({ label, path, icon: Icon }) => {
          const isActive =
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`);

          return (
            <Button
              className={
                isActive
                  ? "bg-baby-blue text-baby-blue-foreground hover:bg-baby-blue/85 hover:text-baby-blue-foreground"
                  : undefined
              }
              key={path}
              asChild
              variant="ghost"
            >
              <NavLink to={path}>
                <Icon className="mr-2 h-4 w-4" />
                {label}
              </NavLink>
            </Button>
          );
        })}
      </nav>

      <div className="ml-auto">
        <Button
          className="border-white bg-white text-slate-900 hover:bg-white/90"
          variant="outline"
          onClick={handleLogout}
          disabled={isSigningOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {isSigningOut ? "Logging Out..." : "Log Out"}
        </Button>
        {logoutError && (
          <p className="mt-2 text-sm text-destructive" role="alert">
            {logoutError}
          </p>
        )}
      </div>
    </header>
  );
}
