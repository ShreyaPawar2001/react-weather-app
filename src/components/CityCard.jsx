import { Link } from "react-router-dom";

export default function CityCard({ r }) {
  const lat = r.latitude?.toString?.() ?? "";
  const lon = r.longitude?.toString?.() ?? "";
  const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");

  return (
    <Link
      to={`/city?name=${encodeURIComponent(r.name)}&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`}
      className="group rounded-xl border bg-white hover:shadow-md transition p-4 flex justify-between"
    >
      <div>
        <div className="font-semibold group-hover:text-blue-600">{label}</div>
        <div className="text-xs text-gray-500">Lat {lat} • Lon {lon}</div>
      </div>
      <div className="text-sm text-gray-400">{r.country_code}</div>
    </Link>
  );
}
