import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCreateBoat } from "../hooks/useBoats";

function parseOptionalNumber(value: string): number | null {
  if (!value) {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? null : parsedValue;
}

function CreateBoatDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [make, setMake] = useState("");
  const [year, setYear] = useState("");
  const [seats, setSeats] = useState("1");
  const [inboard, setInboard] = useState("");
  const [minWeight, setMinWeight] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [pitch, setPitch] = useState("");
  const [isRetired, setIsRetired] = useState(false);
  const [notes, setNotes] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const createBoat = useCreateBoat();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    createBoat.mutate(
      {
        name: name.trim(),
        make: make.trim() || null,
        year: parseOptionalNumber(year),
        seats: Number(seats),
        inboard: parseOptionalNumber(inboard),
        min_weight: parseOptionalNumber(minWeight),
        max_weight: parseOptionalNumber(maxWeight),
        pitch: parseOptionalNumber(pitch),
        is_manually_retired: isRetired,
        notes,
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          setName("");
          setMake("");
          setYear("");
          setSeats("1");
          setInboard("");
          setMinWeight("");
          setMaxWeight("");
          setPitch("");
          setIsRetired(false);
          setNotes("");
        },
      },
    );
  }

  const inputClass =
    "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

  return (
    <>
      <Button
        onClick={() => {
          createBoat.reset();
          setIsOpen(true);
        }}
        size="sm"
        variant="secondary"
      >
        <Plus aria-hidden="true" />
        Add boat
      </Button>
      {isOpen && (
        <dialog
          aria-labelledby="create-boat-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,42rem)] max-w-none overflow-y-auto rounded-lg border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
          onCancel={() => setIsOpen(false)}
          onClose={() => setIsOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
          ref={dialogRef}
        >
          <form className="space-y-5 p-6" onSubmit={handleCreate}>
            <header>
              <h2 className="text-lg font-semibold" id="create-boat-title">
                Add boat
              </h2>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Name</span>
                <input autoFocus className={inputClass} onChange={(e) => setName(e.target.value)} required value={name} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Make</span>
                <input className={inputClass} onChange={(e) => setMake(e.target.value)} value={make} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Year</span>
                <input className={inputClass} onChange={(e) => setYear(e.target.value)} step="1" type="number" value={year} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Seats</span>
                <input className={inputClass} min="1" onChange={(e) => setSeats(e.target.value)} required step="1" type="number" value={seats} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Spread (cm)</span>
                <input className={inputClass} min="0" onChange={(e) => setInboard(e.target.value)} step="any" type="number" value={inboard} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Minimum weight (lbs)</span>
                <input className={inputClass} min="0" onChange={(e) => setMinWeight(e.target.value)} step="any" type="number" value={minWeight} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Maximum weight (lbs)</span>
                <input className={inputClass} min="0" onChange={(e) => setMaxWeight(e.target.value)} step="any" type="number" value={maxWeight} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Pitch (°)</span>
                <input className={inputClass} onChange={(e) => setPitch(e.target.value)} step="any" type="number" value={pitch} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input checked={isRetired} className="size-4 accent-primary" onChange={(e) => setIsRetired(e.target.checked)} type="checkbox" />
              Retired
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="create-boat-notes">Notes</label>
              <Textarea id="create-boat-notes" onChange={(e) => setNotes(e.target.value)} value={notes} />
            </div>
            {createBoat.error && (
              <p className="text-sm text-destructive" role="alert">
                Could not create boat: {createBoat.error.message}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button disabled={createBoat.isPending} onClick={() => setIsOpen(false)} type="button" variant="outline">Cancel</Button>
              <Button disabled={createBoat.isPending} type="submit">
                <Save aria-hidden="true" />
                {createBoat.isPending ? "Creating..." : "Create boat"}
              </Button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}

export default CreateBoatDialog;
