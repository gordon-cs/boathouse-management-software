import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseErgType } from "../api/ergs.api";
import { useCreateErg } from "../hooks/useErgs";

function CreateErgDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [model, setModel] = useState("");
  const [type, setType] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isRetired, setIsRetired] = useState(false);
  const [notes, setNotes] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const createErg = useCreateErg();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function resetForm() {
    setNumber("");
    setName("");
    setYear("");
    setModel("");
    setType("");
    setIsAvailable(true);
    setIsRetired(false);
    setNotes("");
  }

  function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const ergType = parseErgType(type);

    if (!ergType) {
      return;
    }

    createErg.mutate(
      {
        number: Number(number),
        name: name.trim() || null,
        year: Number(year),
        model: model.trim() || null,
        type: ergType,
        is_available: isAvailable,
        is_retired: isRetired,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          resetForm();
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
          createErg.reset();
          setIsOpen(true);
        }}
        size="sm"
        variant="secondary"
      >
        <Plus aria-hidden="true" />
        Add erg
      </Button>
      {isOpen && (
        <dialog
          aria-labelledby="create-erg-title"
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
              <h2 className="text-lg font-semibold" id="create-erg-title">
                Add erg
              </h2>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Number</span>
                <input
                  autoFocus
                  className={inputClass}
                  min="1"
                  onChange={(event) => setNumber(event.target.value)}
                  required
                  step="1"
                  type="number"
                  value={number}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Name</span>
                <input
                  className={inputClass}
                  onChange={(event) => setName(event.target.value)}
                  value={name}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Year</span>
                <input
                  className={inputClass}
                  onChange={(event) => setYear(event.target.value)}
                  required
                  step="1"
                  type="number"
                  value={year}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Model</span>
                <input
                  className={inputClass}
                  onChange={(event) => setModel(event.target.value)}
                  value={model}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Type</span>
                <select
                  className={inputClass}
                  onChange={(event) => setType(event.target.value)}
                  required
                  value={type}
                >
                  <option value="">Select type</option>
                  <option value="row_erg">Row erg</option>
                  <option value="ski_erg">Ski erg</option>
                  <option value="bike_erg">Bike erg</option>
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                checked={isAvailable}
                className="size-4 accent-primary"
                onChange={(event) => setIsAvailable(event.target.checked)}
                type="checkbox"
              />
              Available for checkout
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                checked={isRetired}
                className="size-4 accent-primary"
                onChange={(event) => setIsRetired(event.target.checked)}
                type="checkbox"
              />
              Hide from rower checkouts
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="create-erg-notes">
                Notes
              </label>
              <Textarea
                id="create-erg-notes"
                onChange={(event) => setNotes(event.target.value)}
                value={notes}
              />
            </div>
            {createErg.error && (
              <p className="text-sm text-destructive" role="alert">
                Could not create erg: {createErg.error.message}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button
                disabled={createErg.isPending}
                onClick={() => setIsOpen(false)}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
              <Button disabled={createErg.isPending} type="submit">
                <Save aria-hidden="true" />
                {createErg.isPending ? "Creating..." : "Create erg"}
              </Button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}

export default CreateErgDialog;
