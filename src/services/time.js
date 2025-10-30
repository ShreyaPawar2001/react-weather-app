import { safeFetch } from "../lib/fetcher";

export function fetchLocalTime(timezone) {
  const tz = encodeURIComponent(timezone);
  return safeFetch(`https://worldtimeapi.org/api/timezone/${tz}`);
}
