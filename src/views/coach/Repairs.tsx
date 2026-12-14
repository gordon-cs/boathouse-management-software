import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DataTable, { type DataTableColumn } from "@/components/ui/DataTable";
import RecordBrowserLayout from "@/components/ui/RecordBrowserLayout";
import RecordNotes from "@/components/ui/RecordNotes";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Boat } from "@features/boats/api/boats.api";
import { useBoats } from "@features/boats/hooks/useBoats";
import type { Erg } from "@features/ergs/api/ergs.api";
import { useErgs } from "@features/ergs/hooks/useErgs";
import { useCheckouts } from "@features/checkouts/hooks/useCheckouts";
import CreateRepairDialog from "@features/repairs/components/CreateRepairDialog";
import EditRepairDialog from "@features/repairs/components/EditRepairDialog";
import { useRepairs } from "@features/repairs/hooks/useRepairs";
import type { Repair } from "@features/repairs/api/repairs.api";
import { formatCheckoutDate } from "@features/checkouts/checkoutTime";
import { useUsers } from "@features/users/hooks/useUsers";
import { getUserDisplayName } from "@features/users/api/users.api";

function formatRepairStatus(status: Repair["status"]) {
  return status === "to_do"
    ? "To do"
    : status === "in_progress"
      ? "In progress"
      : "Complete";
}

type EquipmentInfo = {
  label: "Boat" | "Erg";
  name: string;
  path: string;
};

function getBoatInfo(boat: Boat): EquipmentInfo {
  return {
    label: "Boat",
    name: boat.name ?? `Boat #${boat.boat_id}`,
    path: `/boats?boatId=${boat.boat_id}`,
  };
}

function getErgInfo(erg: Erg): EquipmentInfo {
  return {
    label: "Erg",
    name: `${erg.number} — ${erg.name?.trim() || "Unnamed erg"}`,
    path: `/ergs?ergId=${erg.erg_id}`,
  };
}

function Repairs() {
  const { repairId } = useParams();
  const navigate = useNavigate();
  const [repairType, setRepairType] = useState<"boat" | "erg">("boat");
  const repairs = useRepairs();
  const boats = useBoats();
  const ergs = useErgs();
  const checkouts = useCheckouts();
  const users = useUsers();

  if (
    repairs.isPending ||
    boats.isPending ||
    ergs.isPending ||
    checkouts.isPending ||
    users.isPending
  ) {
    return <p className="text-sm text-muted-foreground">Loading repairs...</p>;
  }

  const error =
    repairs.error ?? boats.error ?? ergs.error ?? checkouts.error ?? users.error;
  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Could not load repairs: {error.message}
      </p>
    );
  }

  const equipmentById = new Map<number, EquipmentInfo>();
  for (const boat of boats.data ?? []) {
    equipmentById.set(boat.boat_id, getBoatInfo(boat));
  }
  for (const erg of ergs.data ?? []) {
    equipmentById.set(erg.erg_id, getErgInfo(erg));
  }
  const repairList = (repairs.data ?? []).filter(
    (repair) =>
      equipmentById.get(repair.object_id)?.label ===
      (repairType === "boat" ? "Boat" : "Erg"),
  );
  const selectedRepair =
    repairList.find((repair) => repair.repair_id === Number(repairId)) ??
    (repairId ? undefined : repairList[0]);
  const selectedEquipment = selectedRepair
    ? equipmentById.get(selectedRepair.object_id)
    : undefined;
  const userNames = new Map(
    (users.data ?? []).map((user) => [user.user_id, getUserDisplayName(user)])
  );
  const columns: DataTableColumn<Repair>[] = [
    {
      id: "repair",
      header: "#",
      getValue: (repair) => repair.repair_id,
      getSearchValue: (repair) =>
        `Repair #${repair.repair_id} ${repair.repair_type ?? ""}`,
      render: (repair) => (
        <Link
          aria-current={selectedRepair?.repair_id === repair.repair_id ? "page" : undefined}
          className="block rounded-md px-2 py-1 font-medium text-primary underline underline-offset-4 hover:decoration-2"
          to={`/repairs/${repair.repair_id}`}
        >
          {repair.repair_id}
        </Link>
      ),
    },
    {
      id: "equipment",
      header: "Equipment",
      getValue: (repair) =>
        equipmentById.get(repair.object_id)?.name ?? "Equipment unavailable",
    },
    {
      id: "type",
      header: "Type",
      getValue: (repair) => repair.repair_type,
    },
    {
      id: "status",
      header: "Status",
      getValue: (repair) => repair.status !== "complete",
      getSearchValue: (repair) => formatRepairStatus(repair.status),
      render: (repair) => formatRepairStatus(repair.status),
    },
    {
      id: "rowable",
      header: "Rowable",
      getValue: (repair) => repair.is_usable,
    },
    {
      id: "date",
      header: "Date",
      getValue: (repair) => repair.date,
      getSearchValue: (repair) => formatCheckoutDate(repair.date),
      render: (repair) => formatCheckoutDate(repair.date),
    },
    {
      id: "rower",
      header: "Reported by",
      getValue: (repair) =>
        userNames.get(repair.user_id) ?? `User #${repair.user_id}`,
      render: (repair) => (
        <Link
          className="text-primary underline underline-offset-4 hover:decoration-2"
          to={`/rowers?rowerId=${encodeURIComponent(repair.user_id)}`}
        >
          {userNames.get(repair.user_id) ?? `User #${repair.user_id}`}
        </Link>
      ),
    },
    {
      id: "checkout",
      header: "Checkout",
      getValue: (repair) =>
        repair.check_out_id === null ? null : repair.check_out_id,
      render: (repair) =>
        repair.check_out_id === null ? (
          "Not linked"
        ) : (
          <Link
            className="text-primary underline underline-offset-4 hover:decoration-2"
            to={`/checkouts/${repair.check_out_id}`}
          >
            {repair.check_out_id}
          </Link>
        ),
    },
  ];

  return (
    <RecordBrowserLayout
      title="Repairs"
      description="Browse repair records and their linked information."
      headerAction={
        <div aria-label="Filter repairs by equipment type" className="flex items-center gap-3">
          <span
            className={repairType === "boat" ? "font-semibold text-foreground" : "text-muted-foreground"}
          >
            Boat
          </span>
          <button
            aria-checked={repairType === "erg"}
            aria-label="Toggle between boat and erg repairs"
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-aqua bg-muted transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            onClick={() =>
              setRepairType((current) => (current === "boat" ? "erg" : "boat"))
            }
            role="switch"
            type="button"
          >
            <span
              className={`pointer-events-none inline-block size-4 rounded-full bg-baby-blue shadow transition-transform ${
                repairType === "erg" ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
          <span
            className={repairType === "erg" ? "font-semibold text-foreground" : "text-muted-foreground"}
          >
            Erg
          </span>
        </div>
      }
      listTitle="Repairs"
      listDescription="Select a repair to view its information."
      listCardClassName="self-start"
      listAction={
        <CreateRepairDialog
          boats={boats.data ?? []}
          checkouts={checkouts.data ?? []}
          equipmentType={repairType}
          ergs={ergs.data ?? []}
        />
      }
      list={
        <DataTable
          columns={columns}
          emptyMessage={`No ${repairType} repairs found.`}
          getRowId={(repair) => repair.repair_id}
          onRowClick={(repair) => navigate(`/repairs/${repair.repair_id}`)}
          rows={repairList}
          selectedRowId={selectedRepair?.repair_id}
          scrollable
          defaultSort={[
            { columnId: "status", direction: "descending" },
            { columnId: "date", direction: "descending" },
          ]}
          searchLabel="Search repairs"
        />
      }
    >
      {selectedRepair ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>
                Repair #{selectedRepair.repair_id}
              </CardTitle>
              <CardDescription>
                {selectedRepair.repair_type ?? "Repair details"}
              </CardDescription>
              {selectedEquipment && (
                <CardAction>
                  <EditRepairDialog
                    boats={boats.data ?? []}
                    checkouts={checkouts.data ?? []}
                    equipmentType={repairType}
                    ergs={ergs.data ?? []}
                    repair={selectedRepair}
                    users={users.data ?? []}
                  />
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className="record-detail-label">Type</dt>
                  <dd>{selectedRepair.repair_type ?? "Not recorded"}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Date</dt>
                  <dd>
                    {selectedRepair.date
                      ? formatCheckoutDate(selectedRepair.date)
                      : "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt className="record-detail-label">Status</dt>
                  <dd>{formatRepairStatus(selectedRepair.status)}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Rowable</dt>
                  <dd>{selectedRepair.is_usable ? "Yes" : "No"}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Equipment</dt>
                  <dd>
                    {selectedEquipment ? (
                      <Link
                        className="text-primary underline underline-offset-4 hover:decoration-2"
                        to={selectedEquipment.path}
                      >
                        {selectedEquipment.label} {selectedEquipment.name}
                      </Link>
                    ) : (
                      "Equipment unavailable"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="record-detail-label">Checkout</dt>
                  <dd>
                    {selectedRepair.check_out_id === null ? (
                      "Not linked"
                    ) : (
                      <Link
                        className="text-primary underline underline-offset-4 hover:decoration-2"
                        to={`/checkouts/${selectedRepair.check_out_id}`}
                      >
                        Checkout #{selectedRepair.check_out_id}
                      </Link>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="record-detail-label">Reported by</dt>
                  <dd>
                    {selectedRepair.user_id === null
                      ? "Not recorded"
                      : (
                          <Link
                            className="text-primary underline underline-offset-4 hover:decoration-2"
                            to={`/rowers?rowerId=${encodeURIComponent(selectedRepair.user_id)}`}
                          >
                            {userNames.get(selectedRepair.user_id) ??
                              `User #${selectedRepair.user_id}`}
                          </Link>
                        )}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="record-detail-label">Details</dt>
                  <dd className="whitespace-pre-wrap">
                    {selectedRepair.data ?? "Not recorded"}
                  </dd>
                </div>
              </dl>
              <RecordNotes
                key={selectedRepair.repair_id}
                notes={selectedRepair.notes}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked documents</CardTitle>
              <CardDescription>
                Documents associated with this repair.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                No linked documents are available yet.
              </p>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-6">
            <p className="text-sm text-muted-foreground">
              {repairList.length
                ? repairId
                  ? `Repair #${repairId} was not found. Select a repair from the list.`
                  : "Select a repair from the list to view its information."
                : "No repairs found."}
            </p>
          </CardContent>
        </Card>
      )}
    </RecordBrowserLayout>
  );
}

export default Repairs;
