import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Boat } from "@features/boats/api/boats.api";
import type { Erg } from "@features/ergs/api/ergs.api";
import { getUserDisplayName, type User } from "@features/users/api/users.api";
import { useCreateCheckout } from "../hooks/useCheckouts";
import { joinCheckoutTimestamp } from "../checkoutTime";

function todayLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currentTimeLocal(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function CreateCheckoutDialog({
  equipmentType,
  boats,
  ergs,
  users,
  buttonLabel,
}: {
  equipmentType: "boat" | "erg";
  boats: Boat[];
  ergs: Erg[];
  users: User[];
  buttonLabel?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [date, setDate] = useState(todayLocal);
  const [timeOut, setTimeOut] = useState(currentTimeLocal);
  const [timeIn, setTimeIn] = useState("");
  const [objectId, setObjectId] = useState("");
  const [userId, setUserId] = useState("");
  const [notes, setNotes] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const createCheckout = useCreateCheckout();
  const equipmentOptions =
    equipmentType === "boat"
      ? boats.map((boat) => ({
          id: boat.boat_id,
          name: boat.name || `Boat #${boat.boat_id}`,
        }))
      : ergs.map((erg) => ({
          id: erg.erg_id,
          name: `${erg.number} — ${erg.name?.trim() || "Unnamed erg"}`,
        }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function openDialog() {
    createCheckout.reset();
    setDate(todayLocal());
    setTimeOut(currentTimeLocal());
    setTimeIn("");
    setObjectId(equipmentOptions[0] ? String(equipmentOptions[0].id) : "");
    setUserId(users[0]?.user_id ?? "");
    setNotes("");
    setIsOpen(true);
  }

  function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    createCheckout.mutate(
      {
        object_id: Number(objectId),
        user_id: userId,
        time_out: joinCheckoutTimestamp(date, timeOut),
        time_in: timeIn ? joinCheckoutTimestamp(date, timeIn) : null,
        notes,
      },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  const inputClass =
    "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
  const equipmentName = equipmentType === "boat" ? "Boat" : "Erg";
  const actionName = `Create new ${equipmentType} checkout`;

  return (
    <>
      <Button
        disabled={!equipmentOptions.length || !users.length}
        onClick={openDialog}
        size="sm"
        variant="secondary"
      >
        <Plus aria-hidden="true" />
        {buttonLabel ?? actionName}
      </Button>
      {isOpen && (
        <dialog
          aria-labelledby="create-checkout-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,42rem)] max-w-none overflow-y-auto rounded-lg border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
          onCancel={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
          ref={dialogRef}
        >
          <form className="space-y-5 p-6" onSubmit={handleCreate}>
            <h2 className="text-lg font-semibold" id="create-checkout-title">
              {actionName}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Date</span>
                <input autoFocus className={inputClass} onChange={(e) => setDate(e.target.value)} required type="date" value={date} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>{equipmentName}</span>
                <select className={inputClass} onChange={(e) => setObjectId(e.target.value)} required value={objectId}>
                  {equipmentOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Time out</span>
                <input className={inputClass} onChange={(e) => setTimeOut(e.target.value)} required type="time" value={timeOut} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Time in</span>
                <input className={inputClass} onChange={(e) => setTimeIn(e.target.value)} type="time" value={timeIn} />
              </label>
            </div>
            <label className="block space-y-2 text-sm font-medium">
              <span>Primary rower</span>
              <select className={inputClass} onChange={(e) => setUserId(e.target.value)} required value={userId}>
                {users.map((user) => <option key={user.user_id} value={user.user_id}>{getUserDisplayName(user)}</option>)}
              </select>
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="create-checkout-notes">Notes</label>
              <Textarea id="create-checkout-notes" onChange={(e) => setNotes(e.target.value)} value={notes} />
            </div>
            {createCheckout.error && (
              <p className="text-sm text-destructive" role="alert">
                Could not create checkout: {createCheckout.error.message}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button disabled={createCheckout.isPending} onClick={() => setIsOpen(false)} type="button" variant="outline">Cancel</Button>
              <Button disabled={createCheckout.isPending} type="submit">
                <Save aria-hidden="true" />
                {createCheckout.isPending ? "Creating..." : "Create checkout"}
              </Button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}

export default CreateCheckoutDialog;
