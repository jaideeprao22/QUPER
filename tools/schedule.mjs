export const times = ["10:00", "13:00", "16:00"];
export const dateRange = 60;
export function dateInVerbier(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(now);
}
