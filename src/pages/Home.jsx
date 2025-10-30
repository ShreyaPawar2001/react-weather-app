import { useEffect, useMemo, useState } from "react";
import { fetchAllCountries } from "../services/countries";
import { searchCity, reverseGeocode } from "../services/geocode";
import useDebounce from "../hooks/useDebounce";
import SearchBar from "../components/SearchBar";
import CountryCard from "../components/CountryCard";
import CityCard from "../components/CityCard";

export default function Home() {
  const [mode, setMode] = useState("country"); // "country" | "city"

  // Country state (unchanged)
  const [all, setAll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const debouncedQ = useDebounce(q, 300);

  // City state
  const [cityResults, setCityResults] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityErr, setCityErr] = useState(null);

  useEffect(() => {
    if (mode !== "country") return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchAllCountries();
        if (!cancelled) setAll(data);
      } catch (e) {
        if (!cancelled) setErr(e?.message || "Failed to load countries");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [mode]);

  // City search effect
  useEffect(() => {
    if (mode !== "city") return;
    const text = debouncedQ.trim();
    if (text.length < 2) { setCityResults([]); setCityErr(null); return; }

    let cancelled = false;
    (async () => {
      try {
        setCityLoading(true);
        setCityErr(null);
        const res = await searchCity(text, 10);
        const results = res?.results || [];
        if (!cancelled) setCityResults(results);
      } catch (e) {
        if (!cancelled) setCityErr(e?.message || "City search failed");
      } finally {
        if (!cancelled) setCityLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [mode, debouncedQ]);

  const filtered = useMemo(() => {
    if (!all) return [];
    if (mode !== "country") return [];
    let out = all;
    if (region) out = out.filter(c => c.region === region);
    const text = debouncedQ.trim().toLowerCase();
    if (text.length >= 2) {
      out = out.filter(c =>
        c.name?.common?.toLowerCase().includes(text) ||
        c.name?.official?.toLowerCase().includes(text)
      );
    }
    return out.sort((a, b) => a.name.common.localeCompare(b.name.common));
  }, [all, region, debouncedQ, mode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50">
      <div className="max-w-7xl mx-auto p-3 space-y-8">
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300">
                <span className="text-2xl">🌍</span>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                World Explorer
              </h1>
              <p className="text-sm text-gray-500 mt-1">Discover countries & cities worldwide</p>
            </div>
          </div>
          
          {/* Mode Toggle */}
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl p-1.5 shadow-lg border border-gray-100">
            <button
              onClick={() => setMode("country")}
              className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${
                mode === "country" 
                  ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white shadow-md transform scale-105" 
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              Countries
            </button>
            <button
              onClick={() => setMode("city")}
              className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${
                mode === "city" 
                  ? "bg-gradient-to-r from-teal-400 to-blue-500 text-white shadow-md transform scale-105" 
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              Cities
            </button>
          </div>
        </header>

        {/* Search & Actions Section */}
        <div className="space-y-4">
          <SearchBar q={q} setQ={setQ} region={region} setRegion={setRegion} />
          
          {mode === "city" && (
            <div className="flex items-center gap-2 text-sm text-gray-500 animate-fade-in">
              <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></div>
              <span>Type at least 2 characters to search cities</span>
            </div>
          )}

          {/* Location Button */}
          <div className="flex justify-center">
            <button
              onClick={() => {
                if (!navigator.geolocation) return alert("Geolocation not supported");
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    try {
                      const { latitude, longitude } = pos.coords;
                      const data = await reverseGeocode(latitude, longitude);
                      const r = data?.results?.[0];
                      const city = r?.name || "Unknown";
                      const country = r?.country || r?.country_code || "";
                      const label = country ? `${city}, ${country}` : city;

                      window.location.href =
                        `/city?name=${encodeURIComponent(label)}&lat=${latitude}&lon=${longitude}`;
                    } catch (e) {
                      console.error("Reverse geocode failed:", e);
                      const { latitude, longitude } = pos.coords;
                      window.location.href =
                        `/city?name=${encodeURIComponent("Current Location")}&lat=${latitude}&lon=${longitude}`;
                    }
                  },
                  () => alert("Couldn't get location. Please allow permission.")
                );
              }}
              className="group relative px-6 py-3.5 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-blue-300 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white transform group-hover:scale-110 transition-transform duration-300">
                  <span className="text-lg">📍</span>
                </div>
                <div className="text-left">
                  <div className="font-semibold text-gray-800">Use my location</div>
                  <div className="text-xs text-gray-500">Find places near you</div>
                </div>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-400/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {mode === "country" ? (
            <>
              {loading && (
                <div className="flex justify-center items-center py-12">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-gray-600 font-medium">Loading countries...</span>
                  </div>
                </div>
              )}
              {err && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-center shadow-sm">
                  {err}
                </div>
              )}
              {!loading && !err && (
                <>
                  <div className="text-center text-gray-600 bg-white/60 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-gray-100">
                    Showing <b className="text-gray-800">{filtered.length}</b> {region ? `${region} ` : ""}countries
                    {debouncedQ.length >= 2 ? ` matching "${debouncedQ}"` : ""}
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map(c => <CountryCard key={c.cca3} country={c} />)}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              {cityLoading && (
                <div className="flex justify-center items-center py-12">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border-3 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-gray-600 font-medium">Searching cities...</span>
                  </div>
                </div>
              )}
              {cityErr && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-center shadow-sm">
                  {cityErr}
                </div>
              )}
              {!cityLoading && !cityErr && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {cityResults.map(r => <CityCard key={`${r.id}-${r.latitude}-${r.longitude}`} r={r} />)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}