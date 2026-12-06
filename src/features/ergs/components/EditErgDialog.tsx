import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Pencil, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Erg } from "../api/ergs.api";
import { parseErgType } from "../api/ergs.api";
import { useUpdateErg } from "../hooks/useErgs";

type ErgDraft = {
  number: string;
  name: string;
  year: string;
  model: string;
  type: string;
  isAvailable: boolean | null;
  isRetired: boolean;
  notes: string;
};

function getErgDraft(erg: Erg): ErgDraft {
  return {
    number: String(erg.number),
    name: erg.name ?? "",
    year: String(erg.year),
    model: erg.model ?? "",
    type: erg.type ?? "",
    isAvailable: erg.is_available,
    isRetired: erg.is_retired ?? false,
    notes: erg.notes ?? "",
  };
}

function EditErgDialog({ erg }: { erg: Erg }) {
  const [draft, setDraft] = useState<ErgDraft | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const updateErg = useUpdateErg();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (draft && !dialog.open) {
      dialog.showModal();
    } else if (!draft && dialog.open) {
      dialog.close();
    }
  }, [draft]);

  function handleSave(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft) {
      return;
    }

    const type = parseErgType(draft.type);
    if (!type) {
      return;
    }

    updateErg.mutate(
      {
        ergId: erg.erg_id,
        updates: {
          number: Number(draft.number),
          name: draft.name.trim() || null,
          year: Number(draft.year),
          model: draft.model.trim() || null,
          type,
          is_available: draft.isAvailable,
          is_retired: draft.isRetired,
          notes: draft.notes.trim() || null,
        },
      },
      { onSuccess: () => setDraft(null) },
    );
  }

  return (
    <>
      <Button
        onClick={() => {
          updateErg.reset();
          setDraft(getErgDraft(erg));
        }}
        size="sm"
        variant="secondary"
      >
        <Pencil aria-hidden="true" />
        Edit erg
      </Button>

      {draft && (
        <dialog
          aria-labelledby="edit-erg-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,42rem)] max-w-none overflow-y-auto rounded-lg border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
          onCancel={() => setDraft(null)}
          onClose={() => setDraft(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDraft(null);
            }
          }}
          ref={dialogRef}
        >
          <form className="space-y-5 p-6" onSubmit={handleSave}>
            <header className="space-y-1">
              <h2 className="text-lg font-semibold" id="edit-erg-title">
                Edit erg
              </h2>
              <p className="text-sm text-muted-foreground">
                Erg {draft.number}
              </p>
            </header>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Number</span>
                <input
                  autoFocus
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  min="1"
                  onChange={(event) =>
                    setDraft({ ...draft, number: event.target.value })
                  }
                  required
                  step="1"
                  type="number"
                  value={draft.number}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Name</span>
                <input
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                  value={draft.name}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Year</span>
                <input
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  onChange={(event) =>
                    setDraft({ ...draft, year: event.target.value })
                  }
                  required
                  step="1"
                  type="number"
                  value={draft.year}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Model</span>
                <input
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  onChange={(event) =>
                    setDraft({ ...draft, model: event.target.value })
                  }
                  value={draft.model}
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Type</span>
                <select
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  onChange={(event) =>
                    setDraft({ ...draft, type: event.target.value })
                  }
                  required
                  value={draft.type}
                >
                  <option value="">Select type</option>
                  <option value="row_erg">Row erg</option>
                  <option value="ski_erg">Ski erg</option>
                  <option value="bike_erg">Bike erg</option>
                </select>
              </label>
            </div>
            <label className="space-y-2 text-sm font-medium">
              <span>Available flag</span>
              <select
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                onChange={(event) => {
                  const value = event.target.value;
                  setDraft({
                    ...draft,
                    isAvailable: value === "" ? null : value === "true",
                  });
                }}
                value={
                  draft.isAvailable === null ? "" : String(draft.isAvailable)
                }
              >
                <option value="">Not recorded</option>
                <option value="true">Available</option>
                <option value="false">Unavailable</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                checked={draft.isRetired}
                className="size-4 accent-primary"
                onChange={(event) =>
                  setDraft({ ...draft, isRetired: event.target.checked })
                }
                type="checkbox"
              />
              Hide from rower checkouts
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="edit-erg-notes">
                Notes
              </label>
              <Textarea
                id="edit-erg-notes"
                onChange={(event) =>
                  setDraft({ ...draft, notes: event.target.value })
                }
                value={draft.notes}
              />
            </div>
            {updateErg.error && (
              <p className="text-sm text-destructive" role="alert">
                Could not save erg: {updateErg.error.message}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button
                disabled={updateErg.isPending}
                onClick={() => setDraft(null)}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
              <Button disabled={updateErg.isPending} type="submit">
                <Save aria-hidden="true" />
                {updateErg.isPending ? "Saving..." : "Save changes"}
              </Button>
            </footer>
          </form>
        </dialog>
      )}
    </>
  );
}

export default EditErgDialog;
