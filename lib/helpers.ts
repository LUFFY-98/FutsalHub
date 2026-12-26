// Small helpers used by the pages

export const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Call our own API and return the JSON answer
export async function api(method: string, url: string, body?: any) {
  const res = await fetch(url, { method, body: body && JSON.stringify(body) });
  return res.json();
}

// 18 -> "6:00 PM"
export function showHour(hour: number) {
  return (hour % 12 || 12) + ":00 " + (hour < 12 ? "AM" : "PM");
}

// Date as "2026-12-25". addDays = 0 is today, 1 is tomorrow
export function getDate(addDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  return d.toLocaleDateString("en-CA");
}

// Day number of a date: 0 = Sunday ... 6 = Saturday
export function dayOfWeek(date: string) {
  return new Date(date).getUTCDay();
}
