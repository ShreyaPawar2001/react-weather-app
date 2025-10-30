import { Link } from "react-router-dom";

export default function CountryCard({ country }) {
  const cap = country.capital?.[0] || "—";
  const flag = country.flags?.png || country.flags?.svg;
  return (
    <Link
      to={`/country/${country.cca3}`}
      className="group rounded-xl border bg-white hover:shadow-md transition p-4 flex gap-4"
    >
      {flag ? (
        <img
          src={flag}
          alt={country.flags?.alt || `${country.name?.common} flag`}
          className="w-16 h-10 object-cover rounded"
          loading="lazy"
        />
      ) : (
        <div className="w-16 h-10 bg-gray-200 rounded" />
      )}
      <div className="flex-1">
        <div className="font-semibold group-hover:text-blue-600">
          {country.name?.common}
        </div>
        <div className="text-sm text-gray-600">
          {country.region} {country.subregion ? `• ${country.subregion}` : ""}
        </div>
        <div className="text-xs text-gray-500">
          Capital: {cap} • Pop: {country.population?.toLocaleString?.() || "—"}
        </div>
      </div>
    </Link>
  );
}
