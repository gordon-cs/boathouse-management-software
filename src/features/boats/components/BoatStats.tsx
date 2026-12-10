import type { Boat } from "../api/boats.api";

function BoatStats({ boat }: { boat: Boat }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <div>
        <dt className="record-detail-label">Make</dt>
        <dd>{boat.make ?? "Not recorded"}</dd>
      </div>
      <div>
        <dt className="record-detail-label">Year</dt>
        <dd>{boat.year ?? "Not recorded"}</dd>
      </div>
      <div>
        <dt className="record-detail-label">Seats</dt>
        <dd>{boat.seats}</dd>
      </div>
      <div>
        <dt className="record-detail-label">Spread</dt>
        <dd>{boat.inboard === null ? "Not recorded" : `${boat.inboard} cm`}</dd>
      </div>
      <div>
        <dt className="record-detail-label">Weight class</dt>
        <dd>
          {boat.min_weight ?? "?"}–{boat.max_weight ?? "?"} lbs
        </dd>
      </div>
      <div>
        <dt className="record-detail-label">Pitch</dt>
        <dd>{boat.pitch === null ? "Not recorded" : `${boat.pitch}°`}</dd>
      </div>
      <div>
        <dt className={boat.is_retired ? "record-detail-label !text-destructive" : "record-detail-label"}>
          Retired
        </dt>
        <dd className={boat.is_retired ? "font-semibold text-destructive" : undefined}>
          {boat.is_retired ? "Yes" : "No"}
        </dd>
      </div>
    </dl>
  );
}

export default BoatStats;
