import { useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import CreateCheckoutDialog from "@features/checkouts/components/CreateCheckoutDialog";
import EditCheckoutDialog from "@features/checkouts/components/EditCheckoutDialog";
import {
  useAdditionalRowers,
  useCheckouts,
} from "@features/checkouts/hooks/useCheckouts";
import type { Checkout } from "@features/checkouts/api/checkouts.api";
import { useUsers } from "@features/users/hooks/useUsers";
import { useRepairs } from "@features/repairs/hooks/useRepairs";
import type { Repair } from "@features/repairs/api/repairs.api";
import { getUserDisplayName } from "@features/users/api/users.api";
import {
  formatCheckoutDate,
  formatCheckoutTime,
} from "@features/checkouts/checkoutTime";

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

function getEquipmentInfo(boat: Boat): EquipmentInfo {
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

function Checkouts() {
  const { checkoutId } = useParams();
  const [equipmentFilter, setEquipmentFilter] = useState<
    "all" | "boat" | "erg"
  >("all");
  const checkouts = useCheckouts();
  const boats = useBoats();
  const ergs = useErgs();
  const users = useUsers();
  const additionalRowers = useAdditionalRowers();
  const repairs = useRepairs();

  const isPending =
    checkouts.isPending ||
    boats.isPending ||
    ergs.isPending ||
    users.isPending ||
    additionalRowers.isPending ||
    repairs.isPending;

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading checkouts...</p>;
  }

  const error =
    checkouts.error ??
    boats.error ??
    ergs.error ??
    users.error ??
    additionalRowers.error ??
    repairs.error;

  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Could not load checkouts: {error.message}
      </p>
    );
  }

  const checkoutList = checkouts.data ?? [];
  const equipmentById = new Map<number, EquipmentInfo>();
  for (const boat of boats.data ?? []) {
    equipmentById.set(boat.boat_id, getEquipmentInfo(boat));
  }
  for (const erg of ergs.data ?? []) {
    equipmentById.set(erg.erg_id, getErgInfo(erg));
  }
  const equipmentCheckoutList = checkoutList.filter((checkout) => {
    const equipment = equipmentById.get(checkout.object_id);
    return (
      equipment &&
      (equipmentFilter === "all" ||
        equipment.label === (equipmentFilter === "boat" ? "Boat" : "Erg"))
    );
  });
  const selectedCheckout =
    equipmentCheckoutList.find(
      (checkout) => checkout.check_out_id === Number(checkoutId)
    ) ?? (checkoutId ? undefined : equipmentCheckoutList[0]);
  const selectedEquipment = selectedCheckout
    ? equipmentById.get(selectedCheckout.object_id)
    : undefined;
  const userNames = new Map(
    (users.data ?? []).map((user) => [user.user_id, getUserDisplayName(user)])
  );
  const rowersByCheckout = new Map<number, string[]>();
  for (const rower of additionalRowers.data ?? []) {
    const rowerIds = rowersByCheckout.get(rower.check_out_id) ?? [];
    rowerIds.push(rower.additional_rower_id);
    rowersByCheckout.set(rower.check_out_id, rowerIds);
  }
  const columns: DataTableColumn<Checkout>[] = [
    {
      id: "checkout",
      header: "#",
      getValue: (checkout) => checkout.check_out_id,
      getSearchValue: (checkout) => `Checkout #${checkout.check_out_id}`,
      render: (checkout) => (
        <Link
          aria-current={
            selectedCheckout?.check_out_id === checkout.check_out_id
              ? "page"
              : undefined
          }
          className="font-medium text-primary underline underline-offset-4 hover:decoration-2"
          to={`/checkouts/${checkout.check_out_id}`}
        >
          {checkout.check_out_id}
        </Link>
      ),
    },
    {
      id: "equipment",
      header: "Equipment",
      getValue: (checkout) =>
        equipmentById.get(checkout.object_id)?.name ?? "Equipment unavailable",
    },
    {
      id: "date",
      header: "Date",
      getValue: (checkout) => checkout.time_out,
      getSearchValue: (checkout) => formatCheckoutDate(checkout.time_out),
      render: (checkout) => formatCheckoutDate(checkout.time_out),
    },
  ];

  const selectedRowerIds = selectedCheckout
    ? [
        selectedCheckout.user_id,
        ...(rowersByCheckout.get(selectedCheckout.check_out_id) ?? []),
      ]
    : [];
  const linkedRepairs =
    repairs.data?.filter(
      (repair) =>
        repair.check_out_id === selectedCheckout?.check_out_id &&
        repair.object_id === selectedCheckout.object_id
    ) ?? [];
  const linkedRepairColumns: DataTableColumn<Repair>[] = [
    {
      id: "repair",
      header: "#",
      getValue: (repair) => repair.repair_id,
      render: (repair) => (
        <Link
          className="text-primary underline underline-offset-4 hover:decoration-2"
          to={`/repairs/${repair.repair_id}`}
        >
          {repair.repair_id}
        </Link>
      ),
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
  ];

  return (
    <RecordBrowserLayout
      title="Checkouts"
      description="Browse checkout records and their linked repairs."
      headerAction={
        <label className="flex items-center gap-2 text-sm font-medium">
          <span>Filter by equipment</span>
          <select
            aria-label="Filter checkouts by equipment type"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            onChange={(event) => {
              const filter = event.target.value;
              if (filter === "all" || filter === "boat" || filter === "erg") {
                setEquipmentFilter(filter);
              }
            }}
            value={equipmentFilter}
          >
            <option value="all">All equipment</option>
            <option value="boat">Boats</option>
            <option value="erg">Ergs</option>
          </select>
        </label>
      }
      listTitle="Checkouts"
      listDescription="Select a checkout to view its information."
      listCardClassName="self-start"
      listAction={
        equipmentFilter === "all" ? (
          <div className="flex flex-col gap-2">
            <CreateCheckoutDialog
              boats={boats.data ?? []}
              equipmentType="boat"
              ergs={ergs.data ?? []}
              users={users.data ?? []}
              buttonLabel="Boat Checkout"
            />
            <CreateCheckoutDialog
              boats={boats.data ?? []}
              equipmentType="erg"
              ergs={ergs.data ?? []}
              users={users.data ?? []}
              buttonLabel="Erg Checkout"
            />
          </div>
        ) : (
          <CreateCheckoutDialog
            boats={boats.data ?? []}
            equipmentType={equipmentFilter}
            ergs={ergs.data ?? []}
            users={users.data ?? []}
          />
        )
      }
      list={
        <DataTable
          columns={columns}
          emptyMessage={
            equipmentFilter === "all"
              ? "No checkouts found."
              : `No ${equipmentFilter} checkouts found.`
          }
          getRowId={(checkout) => checkout.check_out_id}
          rows={equipmentCheckoutList}
          selectedRowId={selectedCheckout?.check_out_id}
          scrollable
          defaultSort={[{ columnId: "checkout", direction: "descending" }]}
          searchLabel="Search checkouts"
        />
      }
    >
      {selectedCheckout ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>
                Checkout #{selectedCheckout.check_out_id}
              </CardTitle>
              {selectedEquipment && (
                <CardAction>
                  <EditCheckoutDialog
                    additionalRowers={additionalRowers.data ?? []}
                    boats={boats.data ?? []}
                    checkout={selectedCheckout}
                    equipmentType={
                      selectedEquipment?.label === "Erg" ? "erg" : "boat"
                    }
                    ergs={ergs.data ?? []}
                    users={users.data ?? []}
                  />
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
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
                  <dt className="record-detail-label">Date</dt>
                  <dd>{formatCheckoutDate(selectedCheckout.time_out)}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Time out</dt>
                  <dd>{formatCheckoutTime(selectedCheckout.time_out)}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Time in</dt>
                  <dd>{formatCheckoutTime(selectedCheckout.time_in)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="record-detail-label">Rowers</dt>
                  <dd>
                    {selectedRowerIds.map((userId, index) => (
                      <span key={userId}>
                        {index > 0 ? ", " : ""}
                        <Link
                          className="text-primary underline underline-offset-4 hover:decoration-2"
                          to={`/rowers?rowerId=${encodeURIComponent(userId)}`}
                        >
                          {userNames.get(userId) ?? `User #${userId}`}
                        </Link>
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
              <RecordNotes
                key={selectedCheckout.check_out_id}
                notes={selectedCheckout.notes}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked repairs</CardTitle>
              <CardDescription>
                Repairs reported for this checkout.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={linkedRepairColumns}
                emptyMessage="No repairs are linked to this checkout."
                getRowId={(repair) => repair.repair_id}
                rows={linkedRepairs}
                scrollable
                defaultSort={[
                  { columnId: "status", direction: "descending" },
                  { columnId: "date", direction: "descending" },
                ]}
                searchLabel="Search checkout repairs"
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-6">
            <p className="text-sm text-muted-foreground">
              {equipmentCheckoutList.length
                ? checkoutId
                  ? `Checkout #${checkoutId} was not found. Select a checkout from the list.`
                  : "Select a checkout from the list to view its information."
                : "No checkouts found."}
            </p>
          </CardContent>
        </Card>
      )}
    </RecordBrowserLayout>
  );
}

export default Checkouts;
