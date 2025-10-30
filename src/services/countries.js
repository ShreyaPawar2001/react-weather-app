// src/services/countries.js
import { safeFetch } from "../lib/fetcher";

const BASE = "https://restcountries.com/v3.1";
const FIELDS = [
  "name",
  "cca2",
  "cca3",
  "capital",
  "region",
  "subregion",
  "population",
  "flags",
  "latlng",
  "capitalInfo",
].join(",");

export function fetchAllCountries() {
  return safeFetch(`${BASE}/all?fields=${encodeURIComponent(FIELDS)}`);
}

export function fetchCountryByCCA3(code) {
  const c = encodeURIComponent(code);
  return safeFetch(`${BASE}/alpha/${c}?fields=${encodeURIComponent(FIELDS)}`);
}
