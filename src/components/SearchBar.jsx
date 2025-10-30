export default function SearchBar({ q, setQ, region, setRegion }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <input
        className="border rounded-lg px-3 py-2 w-full sm:w-96"
        placeholder="Search country (min 2 chars)…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <select
        className="border rounded-lg px-3 py-2"
        value={region}
        onChange={(e) => setRegion(e.target.value)}
      >
        <option value="">All regions</option>
        <option value="Africa">Africa</option>
        <option value="Americas">Americas</option>
        <option value="Asia">Asia</option>
        <option value="Europe">Europe</option>
        <option value="Oceania">Oceania</option>
      </select>
    </div>
  );
}
