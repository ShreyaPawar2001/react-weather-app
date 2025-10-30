import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCountryByCCA3 } from "../services/countries";
import { fetchWeather } from "../services/weather";

export default function CountryDetail() {
  const { cca3 } = useParams();
  if (!cca3) return <div className="p-6">Missing country code.</div>;

  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const [weather, setWeather] = useState(null);
  const [wxLoading, setWxLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchCountryByCCA3(cca3);
        const c = Array.isArray(data) ? data[0] : data;
        if (!cancelled) setCountry(c || null);
      } catch (e) {
        if (!cancelled) setErr(e?.message || "Failed to load country");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [cca3]);

  const coords = useMemo(() => {
    if (!country) return null;
    const ll = country.capitalInfo?.latlng || country.latlng;
    return ll && ll.length >= 2 ? { lat: ll[0], lon: ll[1] } : null;
  }, [country]);

  useEffect(() => {
    if (!coords) return;
    let cancelled = false;
    (async () => {
      try {
        setWxLoading(true);
        const w = await fetchWeather(coords.lat, coords.lon);
        if (!cancelled) setWeather(w);
      } finally {
        if (!cancelled) setWxLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [coords]);

  if (loading) return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="fixed inset-0 -z-10 bg-white" />
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-gray-600 font-medium">Loading country data...</span>
        </div>
      </div>
    </div>
  );

  if (err) return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="fixed inset-0 -z-10 bg-white" />
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-700 text-center">
          {err}
        </div>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium mt-4 justify-center mx-auto"
        >
          <span className="text-lg">←</span>
          Back to Home
        </Link>
      </div>
    </div>
  );

  if (!country) return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="fixed inset-0 -z-10 bg-white" />
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <div className="text-gray-600 text-lg mb-4">Country not found.</div>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium"
          >
            <span className="text-lg">←</span>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );

  const flag = country.flags?.svg || country.flags?.png;

  // Derive local time from weather.timezone; fall back to country.timezones[0] if present
  const tz = weather?.timezone || country?.timezones?.[0] || null;
  const localNow = tz ? new Date().toLocaleString([], { timeZone: tz }) : null;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Full-bleed background so it always covers wide laptop screens */}
      <div className="fixed inset-0 -z-10 bg-white" />

      {/* Main Container with proper centering + wider max width for laptops */}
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
          {flag && (
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <img 
                src={flag} 
                alt={country.flags?.alt || "Flag"} 
                className="w-16 h-12 sm:w-20 sm:h-14 md:w-24 md:h-16 object-contain rounded-2xl shadow-md border border-gray-200" 
              />
            </div>
          )}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2 break-words">
              {country.name?.common}
            </h1>
            <p className="text-gray-600 text-base sm:text-lg break-words">
              {country.name?.official}
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 mb-6 auto-rows-fr">
          {/* Country Facts Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300 h-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <span className="text-sm sm:text-lg">📊</span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Country Facts</h2>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600 font-medium text-sm sm:text-base">Official Name</span>
                <span className="text-gray-800 font-semibold text-sm sm:text-base text-right break-words">
                  {country.name?.official}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600 font-medium text-sm sm:text-base">Region</span>
                <span className="text-gray-800 font-semibold text-sm sm:text-base text-right break-words">
                  {country.region}{country.subregion ? ` / ${country.subregion}` : ""}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600 font-medium text-sm sm:text-base">Capital</span>
                <span className="text-gray-800 font-semibold text-sm sm:text-base text-right break-words">
                  {country.capital?.[0] || "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600 font-medium text-sm sm:text-base">Population</span>
                <span className="text-gray-800 font-semibold text-sm sm:text-base text-right">
                  {country.population?.toLocaleString?.() || "—"}
                </span>
              </div>
              {country.area && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium text-sm sm:text-base">Area</span>
                  <span className="text-gray-800 font-semibold text-sm sm:text-base text-right">
                    {country.area.toLocaleString()} km²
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
                  {localNow?.split(', ')[1] || '—'}
                </div>
                <div className="text-base sm:text-lg lg:text-xl text-gray-600 mb-1">
                  {localNow?.split(', ')[0] || '—'}
                </div>
                <div className="text-xs sm:text-sm text-gray-500 break-words">
                  {tz}{weather?.timezone_abbreviation ? ` (${weather.timezone_abbreviation})` : ""}
                </div>
              </div>
            ) : (
              <div className="text-center py-4 sm:py-6 text-gray-500 text-sm sm:text-base">
                No timezone data available
              </div>
            )}
          </div>
        </div>

        {/* Weather Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-500/10 rounded-xl flex items-center justify-center">
              <span className="text-sm sm:text-lg">🌤️</span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Current Weather</h2>
          </div>
          
          {wxLoading ? (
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

        {/* Additional Country Information */}
        <div className="bg-gray-50/50 rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Additional Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
            {country.currencies && (
              <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Currency</span>
                <span className="text-gray-800 font-medium text-sm sm:text-base text-right break-words">
                  {Object.values(country.currencies).map(c => c.name).join(', ')}
                </span>
              </div>
            )}
            {country.languages && (
              <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Languages</span>
                <span className="text-gray-800 font-medium text-sm sm:text-base text-right break-words">
                  {Object.values(country.languages).join(', ')}
                </span>
              </div>
            )}
            {country.timezones && (
              <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Timezones</span>
                <span className="text-gray-800 font-medium text-sm sm:text-base text-right break-words">
                  {country.timezones.slice(0, 3).join(', ')}
                  {country.timezones.length > 3 && '...'}
                </span>
              </div>
            )}
            {country.capitalInfo?.latlng && (
              <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600 text-sm sm:text-base mb-1 sm:mb-0">Coordinates</span>
                <span className="text-gray-800 font-medium text-sm sm:text-base text-right">
                  {country.capitalInfo.latlng[0].toFixed(2)}, {country.capitalInfo.latlng[1].toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
