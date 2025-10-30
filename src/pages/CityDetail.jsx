import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchWeather } from "../services/weather";

function useQuery() {
  const { search } = useLocation();
  return new URLSearchParams(search);
}

export default function CityDetail() {
  const q = useQuery();
  const name = q.get("name") || "Unknown";
  const lat = q.get("lat") ? Number(q.get("lat")) : null;
  const lon = q.get("lon") ? Number(q.get("lon")) : null;

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lat == null || lon == null) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const w = await fetchWeather(lat, lon);
        if (!cancelled) setWeather(w);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [lat, lon]);

  const tz = weather?.timezone || null;
  const localNow = tz ? new Date().toLocaleString([], { timeZone: tz }) : null;

  return (
    <div className="relative min-h-screen w-screen overflow-x-hidden">
      {/* Full-bleed background so it always covers wide laptop screens */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white to-gray-50" />

      {/* Main Container with responsive max width */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium"
          >
            <span className="text-lg">←</span>
            Back to Home
          </Link>
        </div>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 p-4 sm:p-6 bg-gray-50/50 rounded-3xl border border-gray-100 mb-6">
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-r from-teal-400 to-blue-500 rounded-2xl shadow-md flex items-center justify-center">
              <span className="text-2xl sm:text-3xl">🏙️</span>
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2 break-words">
              {name}
            </h1>
            <p className="text-gray-600 text-base sm:text-lg">
              {lat !== null && lon !== null ? (
                <>Latitude: {lat} • Longitude: {lon}</>
              ) : (
                "Location coordinates not available"
              )}
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 mb-6 auto-rows-fr">
          {/* Location Details Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300 h-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <span className="text-sm sm:text-lg">📍</span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Location Details</h2>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600 font-medium text-sm sm:text-base">City Name</span>
                <span className="text-gray-800 font-semibold text-sm sm:text-base text-right break-words">
                  {name}
                </span>
              </div>
              {lat !== null && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium text-sm sm:text-base">Latitude</span>
                  <span className="text-gray-800 font-semibold text-sm sm:text-base text-right">{lat}</span>
                </div>
              )}
              {lon !== null && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium text-sm sm:text-base">Longitude</span>
                  <span className="text-gray-800 font-semibold text-sm sm:text-base text-right">{lon}</span>
                </div>
              )}
              {tz && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium text-sm sm:text-base">Timezone</span>
                  <span className="text-gray-800 font-semibold text-sm sm:text-base text-right break-words">
                    {tz}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Local Time Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300 h-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                <span className="text-sm sm:text-lg">🕒</span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Local Time</h2>
            </div>
            {tz ? (
              <div className="text-center py-3 sm:py-4">
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
                  {localNow?.split(", ")[1] || "—"}
                </div>
                <div className="text-base sm:text-lg lg:text-xl text-gray-600 mb-1">
                  {localNow?.split(", ")[0] || "—"}
                </div>
                <div className="text-xs sm:text-sm text-gray-500 break-words">
                  {tz}{weather?.timezone_abbreviation ? ` (${weather.timezone_abbreviation})` : ""}
                </div>
              </div>
            ) : (
              <div className="text-center py-4 sm:py-6">
                <div className="text-gray-500 text-sm sm:text-base mb-2">
                  Timezone will appear after weather loads
                </div>
                <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            )}
          </div>
        </div>

        {/* Weather Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-500/10 rounded-xl flex items-center justify-center">
              <span className="text-sm sm:text-lg">🌤️</span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Current Weather</h2>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-6 sm:py-8">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-gray-600 text-sm sm:text-base">Loading weather data...</span>
              </div>
            </div>
          ) : weather?.current ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-xl sm:rounded-2xl">
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 mb-1">
                  {weather.current.temperature_2m}°C
                </div>
                <div className="text-xs sm:text-sm text-blue-500 font-medium">Temperature</div>
              </div>
              <div className="text-center p-3 sm:p-4 bg-green-50 rounded-xl sm:rounded-2xl">
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 mb-1">
                  {weather.current.wind_speed_10m} m/s
                </div>
                <div className="text-xs sm:text-sm text-green-500 font-medium">Wind Speed</div>
              </div>
              <div className="text-center p-3 sm:p-4 bg-purple-50 rounded-xl sm:rounded-2xl">
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600 mb-1">
                  {weather.current.relative_humidity_2m}%
                </div>
                <div className="text-xs sm:text-sm text-purple-500 font-medium">Humidity</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8 text-gray-500 bg-gray-50 rounded-xl sm:rounded-2xl">
              <div className="text-base sm:text-lg mb-2">No weather data available</div>
              <div className="text-xs sm:text-sm">Weather information is currently unavailable for this location</div>
            </div>
          )}
        </div>

        {/* Additional Weather Info */}
        {weather?.current && (
          <div className="bg-gray-50/50 rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 mt-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">
              Additional Weather Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
              {weather.current.apparent_temperature !== undefined && (
                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Feels Like</span>
                  <span className="text-gray-800 font-medium text-sm sm:text-base text-right">
                    {weather.current.apparent_temperature}°C
                  </span>
                </div>
              )}
              {weather.current.pressure_msl !== undefined && (
                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Pressure</span>
                  <span className="text-gray-800 font-medium text-sm sm:text-base text-right">
                    {weather.current.pressure_msl} hPa
                  </span>
                </div>
              )}
              {weather.current.cloud_cover !== undefined && (
                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Cloud Cover</span>
                  <span className="text-gray-800 font-medium text-sm sm:text-base text-right">
                    {weather.current.cloud_cover}%
                  </span>
                </div>
              )}
              {tz && (
                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Timezone</span>
                  <span className="text-gray-800 font-medium text-sm sm:text-base text-right break-words">
                    {tz}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
