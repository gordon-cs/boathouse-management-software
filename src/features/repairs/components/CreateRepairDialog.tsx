import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/useAuth";
import type { Boat } from "@features/boats/api/boats.api";
import type { Checkout } from "@features/checkouts/api/checkouts.api";
import type { Erg } from "@features/ergs/api/ergs.api";
import { useCreateRepair } from "../hooks/useRepairs";
import type { Repair } from "../api/repairs.api";

function todayLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function CreateRepairDialog({
  equipmentType,
  boats,
  ergs,
  checkouts,
  buttonLabel,
}: {
  equipmentType: "boat" | "erg";
  boats: Boat[];
  ergs: Erg[];
  checkouts: Checkout[];
  buttonLabel?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [objectId, setObjectId] = useState("");
  const [checkOutId, setCheckOutId] = useState("");
  const [repairType, setRepairType] = useState("");
  const [date, setDate] = useState(todayLocal);
  const [status, setStatus] = useState<Repair["status"]>("to_do");
  const [isUsable, setIsUsable] = useState(false);
  const [details, setDetails] = useState("");
  const [notes, setNotes] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const createRepair = useCreateRepair();
  const { session } = useAuth();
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
    createRepair.reset();
    setObjectId(equipmentOptions[0] ? String(equipmentOptions[0].id) : "");
    setCheckOutId("");
    setRepairType("");
    setDate(todayLocal());
    setStatus("to_do");
    setIsUsable(false);
    setDetails("");
    setNotes("");
    setIsOpen(true);
  }

  function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.user.id) {
      return;
    }

    createRepair.mutate(
      {
        object_id: Number(objectId),
        check_out_id: checkOutId ? Number(checkOutId) : null,
        user_id: session.user.id,
        repair_type: repairType.trim(),
        date,
        status,
        is_usable: isUsable,
        data: details.trim() || null,
        notes: notes.trim() || null,
      },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  const inputClass =
    "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
  const validCheckouts = checkouts.filter(
    (checkout) => checkout.object_id === Number(objectId),
  );
  const equipmentName = equipmentType === "boat" ? "Boat" : "Erg";
  const actionName = `Create new ${equipmentType} repair`;

  return (
    <>
      <Button
        disabled={!equipmentOptions.length || !session?.user.id}
        onClick={openDialog}
        size="sm"
        variant="secondary"
      >
        <Plus aria-hidden="true" />
        {buttonLabel ?? actionName}
      </Button>
      {isOpen && (
        <dialog
          aria-labelledby="create-repair-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,42rem)] max-w-none overflow-y-auto rounded-lg border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
          onCancel={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
          ref={dialogRef}
        >
          <form className="space-y-5 p-6" onSubmit={handleCreate}>
            <h2 className="text-lg font-semibold" id="create-repair-title">
              {actionName}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Type</span>
                <input autoFocus className={inputClass} onChange={(e) => setRepairType(e.target.value)} required value={repairType} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Date</span>
                <input className={inputClass} onChange={(e) => setDate(e.target.value)} required type="date" value={date} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Status</span>
                <select className={inputClass} onChange={(e) => setStatus(e.target.value as Repair["status"])} value={status}>
                  <option value="to_do">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="complete">Complete</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>{equipmentName}</span>
                <select className={inputClass} onChange={(e) => { setObjectId(e.target.value); setCheckOutId(""); }} required value={objectId}>
                  {equipmentOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Linked checkout</span>
                <select className={inputClass} onChange={(e) => setCheckOutId(e.target.value)} value={checkOutId}>
                  <option value="">Not linked</option>
                  {validCheckouts.map((checkout) => <option key={checkout.check_out_id} value={checkout.check_out_id}>Checkout #{checkout.check_out_id}</option>)}
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input checked={isUsable} className="size-4 accent-primary" onChange={(e) => setIsUsable(e.target.checked)} type="checkbox" />
              Usable while repair is pending
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="create-repair-details">Details</label>
              <Textarea id="create-repair-details" onChange={(e) => setDetails(e.target.value)} value={details} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="create-repair-notes">Notes</label>
              <Textarea id="create-repair-notes" onChange={(e) => setNotes(e.target.value)} value={notes} />
            </div>
            {createRepair.error && (
              <p className="text-sm text-destructive" role="alert">
                Could not create repair: {createRepair.error.message}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button disabled={createRepair.isPending} onClick={() => setIsOpen(false)} type="button" variant="outline">Cancel</Button>
              <Button disabled={createRepair.isPending} type="submit">
                <Save aria-hidden="true" />
                {createRepair.isPending ? "Creating..." : "Create repair"}
              </Button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}

export default CreateRepairDialog;
