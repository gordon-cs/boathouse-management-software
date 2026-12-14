export type CheckoutDateTimeParts = {
  date: string;
  time: string;
};

export function splitCheckoutTimestamp(value: string): CheckoutDateTimeParts {
  const timestamp = new Date(value);

  if (Number.isNaN(timestamp.getTime())) {
    return { date: "", time: "" };
  }

  const pad = (part: number) => String(part).padStart(2, "0");

  return {
    date: `${timestamp.getFullYear()}-${pad(timestamp.getMonth() + 1)}-${pad(timestamp.getDate())}`,
    time: `${pad(timestamp.getHours())}:${pad(timestamp.getMinutes())}`,
  };
}

export function joinCheckoutTimestamp(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString();
}

export function formatCheckoutDate(value: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const timestamp = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);

  if (
    Number.isNaN(timestamp.getTime()) ||
    (dateOnly &&
      (timestamp.getFullYear() !== Number(dateOnly[1]) ||
        timestamp.getMonth() !== Number(dateOnly[2]) - 1 ||
        timestamp.getDate() !== Number(dateOnly[3])))
  ) {
    return value;
  }

  return timestamp.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatCheckoutTime(value: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  const timestamp = new Date(value);

  return Number.isNaN(timestamp.getTime())
    ? value
    : timestamp.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatCheckoutDateTime(value: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  const date = formatCheckoutDate(value);
  const time = formatCheckoutTime(value);

  return date === value ? value : `${date}, ${time}`;
}
