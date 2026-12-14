import { Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import CreateErgDialog from "@features/ergs/components/CreateErgDialog";
import EditErgDialog from "@features/ergs/components/EditErgDialog";
import type { Checkout } from "@features/checkouts/api/checkouts.api";
import {
  formatCheckoutDate,
  formatCheckoutDateTime,
} from "@features/checkouts/checkoutTime";
import { useCheckouts } from "@features/checkouts/hooks/useCheckouts";
import type { Erg } from "@features/ergs/api/ergs.api";
import {
  useErgs,
  useRetireErg,
  useUpdateErg,
} from "@features/ergs/hooks/useErgs";
import type { Repair } from "@features/repairs/api/repairs.api";
import { useRepairs } from "@features/repairs/hooks/useRepairs";

function formatErgType(type: Erg["type"]) {
  switch (type) {
    case "row_erg":
      return "Row";
    case "ski_erg":
      return "Ski";
    case "bike_erg":
      return "Bike";
    default:
      return "Not recorded";
  }
}

function getErgDisplayName(erg: Erg) {
  return `${erg.number} — ${erg.name?.trim() || "Unnamed erg"}`;
}

function Ergs() {
  const [searchParams] = useSearchParams();
  const ergs = useErgs();
  const checkouts = useCheckouts();
  const repairs = useRepairs();
  const retireErg = useRetireErg();
  const updateErg = useUpdateErg();

  if (ergs.isPending || checkouts.isPending || repairs.isPending) {
    return <p className="text-sm text-muted-foreground">Loading ergs...</p>;
  }

  const error = ergs.error ?? checkouts.error ?? repairs.error;
  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Could not load erg data: {error.message}
      </p>
    );
  }

  const ergList = ergs.data ?? [];
  const unrowableErgIds = new Set(
    (repairs.data ?? [])
      .filter((repair) => repair.status !== "complete" && !repair.is_usable)
      .map((repair) => repair.object_id),
  );
  const requestedErgId = searchParams.get("ergId");
  const selectedErg =
    ergList.find((erg) => erg.erg_id === Number(requestedErgId)) ??
    (requestedErgId ? undefined : ergList[0]);
  const activeErgIds = new Set(
    (checkouts.data ?? [])
      .filter((checkout) => checkout.time_in === null)
      .map((checkout) => checkout.object_id),
  );
  const statusFor = (erg: Erg) =>
    erg.is_retired
      ? "Retired"
      : activeErgIds.has(erg.erg_id)
        ? "Checked out"
        : erg.is_available === false
          ? "Unavailable"
          : "Available";

  const columns: DataTableColumn<Erg>[] = [
    {
      id: "erg",
      header: "Erg",
      getValue: (erg) => erg.name,
      getSearchValue: (erg) =>
        `${erg.name ?? ""} ${erg.number} ${erg.model ?? ""} ${erg.type ?? ""}`,
      render: (erg) => (
        <Link
          aria-current={selectedErg?.erg_id === erg.erg_id ? "page" : undefined}
          className={`block rounded-md px-2 py-1 font-medium underline underline-offset-4 hover:decoration-2 ${
            erg.is_retired || unrowableErgIds.has(erg.erg_id)
              ? "!text-destructive"
              : "text-primary"
          }`}
          to={`/ergs?ergId=${erg.erg_id}`}
        >
          {getErgDisplayName(erg)}
        </Link>
      ),
    },
    {
      id: "type",
      header: "Type",
      getValue: (erg) => erg.type,
      getSearchValue: (erg) => formatErgType(erg.type),
      render: (erg) => formatErgType(erg.type),
    },
    {
      id: "model",
      header: "Model",
      getValue: (erg) => erg.model,
    },
    {
      id: "status",
      header: "Status",
      getValue: (erg) => statusFor(erg),
      render: (erg) => (
        <span className={erg.is_retired ? "font-medium text-destructive" : undefined}>
          {statusFor(erg)}
        </span>
      ),
    },
  ];

  const selectedCheckouts =
    checkouts.data?.filter(
      (checkout) => checkout.object_id === selectedErg?.erg_id,
    ) ?? [];
  const selectedRepairs =
    repairs.data?.filter((repair) => repair.object_id === selectedErg?.erg_id) ??
    [];

  const checkoutColumns: DataTableColumn<Checkout>[] = [
    {
      id: "erg",
      header: "Erg",
      getValue: () =>
        selectedErg ? getErgDisplayName(selectedErg) : "Erg",
    },
    {
      id: "checkout",
      header: "Checkout",
      getValue: (checkout) => checkout.check_out_id,
      render: (checkout) => (
        <Link
          className="text-primary underline underline-offset-4 hover:decoration-2"
          to={`/checkouts/${checkout.check_out_id}`}
        >
          Checkout #{checkout.check_out_id}
        </Link>
      ),
    },
    {
      id: "time-out",
      header: "Time out",
      getValue: (checkout) => checkout.time_out,
      getSearchValue: (checkout) => formatCheckoutDateTime(checkout.time_out),
      render: (checkout) => formatCheckoutDateTime(checkout.time_out),
    },
    {
      id: "time-in",
      header: "Time in",
      getValue: (checkout) => checkout.time_in,
      getSearchValue: (checkout) => formatCheckoutDateTime(checkout.time_in),
      render: (checkout) => formatCheckoutDateTime(checkout.time_in),
    },
  ];
  const repairColumns: DataTableColumn<Repair>[] = [
    {
      id: "erg",
      header: "Erg",
      getValue: () =>
        selectedErg ? getErgDisplayName(selectedErg) : "Erg",
    },
    {
      id: "repair",
      header: "Repair",
      getValue: (repair) => repair.repair_id,
      render: (repair) => (
        <Link
          className="text-primary underline underline-offset-4 hover:decoration-2"
          to={`/repairs/${repair.repair_id}`}
        >
          Repair #{repair.repair_id}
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
      getValue: (repair) => repair.status,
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
      title="Ergs"
      description="Browse erg inventory, checkout history, and repair records."
      listTitle="Erg inventory"
      listDescription="Select an erg to view its information."
      listCardClassName="self-start"
      listAction={<CreateErgDialog />}
      list={
        <DataTable
          columns={columns}
          defaultSort={[{ columnId: "erg", direction: "ascending" }]}
          emptyMessage="No ergs found."
          getRowId={(erg) => erg.erg_id}
          rows={ergList}
          searchLabel="Search ergs"
          selectedRowId={selectedErg?.erg_id}
          scrollable
        />
      }
    >
      {selectedErg ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>
                {getErgDisplayName(selectedErg)}
              </CardTitle>
              <CardDescription>Erg information</CardDescription>
              <CardAction>
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={retireErg.isPending || updateErg.isPending}
                    onClick={() => {
                      if (selectedErg.is_retired) {
                        updateErg.mutate({
                          ergId: selectedErg.erg_id,
                          updates: { is_retired: false },
                        });
                      } else {
                        retireErg.mutate(selectedErg.erg_id);
                      }
                    }}
                    size="sm"
                    variant={selectedErg.is_retired ? "outline" : "destructive"}
                  >
                    {selectedErg.is_retired ? (
                      <Eye aria-hidden="true" />
                    ) : (
                      <EyeOff aria-hidden="true" />
                    )}
                    {selectedErg.is_retired
                      ? "Show in rower checkouts"
                      : "Hide from rower checkouts"}
                  </Button>
                  <EditErgDialog erg={selectedErg} />
                </div>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-6">
              {(retireErg.error || updateErg.error) && (
                <p className="text-sm text-destructive" role="alert">
                  Could not change erg visibility:{" "}
                  {(retireErg.error ?? updateErg.error)?.message}
                </p>
              )}
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className="record-detail-label">Erg type</dt>
                  <dd>{formatErgType(selectedErg.type)}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Number</dt>
                  <dd>{selectedErg.number}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Model</dt>
                  <dd>{selectedErg.model ?? "Not recorded"}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Year</dt>
                  <dd>{selectedErg.year}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Status</dt>
                  <dd>{statusFor(selectedErg)}</dd>
                </div>
                <div>
                  <dt className="record-detail-label">Available flag</dt>
                  <dd>
                    {selectedErg.is_available === null
                      ? "Not recorded"
                      : selectedErg.is_available
                        ? "Yes"
                        : "No"}
                  </dd>
                </div>
                <div>
                  <dt className={selectedErg.is_retired ? "record-detail-label !text-destructive" : "record-detail-label"}>
                    Retired
                  </dt>
                  <dd className={selectedErg.is_retired ? "font-semibold text-destructive" : undefined}>
                    {selectedErg.is_retired ? "Yes" : "No"}
                  </dd>
                </div>
              </dl>
              <RecordNotes
                key={selectedErg.erg_id}
                notes={selectedErg.notes}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checkouts</CardTitle>
              <CardDescription>Checkouts associated with this erg.</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={checkoutColumns}
                defaultSort={[{ columnId: "time-out", direction: "descending" }]}
                emptyMessage="No checkouts for this erg."
                getRowId={(checkout) => checkout.check_out_id}
                rows={selectedCheckouts}
                scrollable
                searchLabel="Search erg checkouts"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Repairs</CardTitle>
              <CardDescription>Repairs associated with this erg.</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={repairColumns}
                defaultSort={[{ columnId: "date", direction: "descending" }]}
                emptyMessage="No repairs for this erg."
                getRowId={(repair) => repair.repair_id}
                rows={selectedRepairs}
                scrollable
                searchLabel="Search erg repairs"
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-6">
            <p className="text-sm text-muted-foreground">
              {ergList.length
                ? `Erg #${requestedErgId} was not found. Select an erg from the list.`
                : "No ergs found."}
            </p>
          </CardContent>
        </Card>
      )}
    </RecordBrowserLayout>
  );
}

export default Ergs;
