export function getQuery(search = window.location.search) {
  const p = new URLSearchParams(search);
  const out = {};
  for (const [k, v] of p.entries()) out[k] = v;
  return out;
}
