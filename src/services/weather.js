import { safeFetch } from "../lib/fetcher";

export function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "auto"
  });
  return safeFetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
}
