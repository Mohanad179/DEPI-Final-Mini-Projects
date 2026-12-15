export function formatArrival(date) {
  if (!date) return "--";

  const arrival = new Date(date);

  if (Number.isNaN(arrival.getTime())) return "--";

  return arrival.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function getLocalDateTimeNow() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}
