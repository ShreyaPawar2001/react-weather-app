# World Explorer — React + Open Data (No API Keys)

**Goal:**  
Help **Jamie**, an outdoor enthusiast, check the **current weather** for **any city** quickly — or explore countries for fun and learning.

---

##  What This App Does

-  **City Weather Search** — find any city, view **live temperature, wind, humidity**, and **local time**.  
-  **Use My Location** — instantly detect your coordinates via browser **geolocation**, reverse-geocode to your **city & country**, and show weather.  
-  **Country Mode** — explore countries, see **flags, capitals, regions, populations**, and each capital’s weather snapshot.  
-  100% **public APIs** — no tokens or sign-ups required.

---

##  Tech Stack

- **Frontend:** React (with Vite)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS
- **APIs:** Open-Meteo, REST Countries, Nominatim (OpenStreetMap)
- **Data fetching:** Native fetch via `safeFetch` wrapper
- **State management:** React hooks (`useState`, `useEffect`, `useMemo`)

---

##  Pages & Routes

| Path | Description |
|------|--------------|
| `/` | **Home Page** – search cities or countries, toggle modes |
| `/city?name={label}&lat={lat}&lon={lon}` | **City Detail** – shows current weather + local time |
| `/country/:cca3` | **Country Detail** – displays country facts + capital weather |

---

##  Public APIs Used (No API Keys)

###  Open-Meteo Forecast API  
Fetches weather and timezone data.

**Endpoint:**  


**Used for:**
- Current weather data
- Min/max temperature
- Local timezone for each city

 Docs: [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

---

###  Open-Meteo Geocoding API  
For searching cities by name.

**Endpoint:**  


**Used for:**
- Forward geocoding (city → lat/lon)
- Provides city name, country, coordinates, and ID

 Docs: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

---

###  Nominatim (OpenStreetMap) Reverse Geocoding  
For labeling “Use My Location” with a city and country name.

**Endpoint:**  


**Used for:**
- Reverse geocoding (lat/lon → city, country)
- Gives nearest populated place or administrative region

 Docs: [Nominatim Reverse Geocoding](https://nominatim.org/release-docs/latest/api/Reverse/)

---

###  REST Countries v3.1 API  
Provides country-level information.

**Endpoints:**


**Used for:**
- Country name, capital, region, subregion
- Flags and population
- Lat/Lon for capital → weather lookup

 Docs: [REST Countries API](https://restcountries.com/)

---

##  Data Flow Summary

1. **Search city**
   → `/v1/search` (Open-Meteo Geocoding)  
   → returns `{ name, lat, lon, country }`

2. **Select city**
   → `/city?name=City&lat=...&lon=...`

3. **City Detail Page**
   → `/v1/forecast` (Open-Meteo Forecast)
   → displays weather + local time from `timezone=auto`

4. **Use My Location**
   → `navigator.geolocation`
   → coordinates → `Nominatim /reverse`
   → labels city & country → fetches weather

5. **Country Mode**
   → REST Countries `/v3.1/all`  
   → Displays facts + optional weather via capital coordinates

---

---

##  Error Handling & Edge Cases

- **REST Countries 400:** fixed by always including `fields` in query.
- **Reverse geocode errors:** fallback to `"Current Location"` label.
- **Timezone calculation:** derived from Open-Meteo `timezone=auto` → formatted via JS `Intl.DateTimeFormat`.
- **Network failure:** graceful message shown via `safeFetch`.
- **No results:** user-friendly “No data available” messages.

---

##  Testing Scenarios

-  Search any city (e.g., "Tokyo") → current weather visible  
-  Click “Use My Location” → weather + “City, Country” shown  
-  Switch to **Country** mode → all countries displayed  
-  Select a country → details + local weather visible  
-  App works with no keys, minimal API calls

---

##  Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# App will start at:
#  http://localhost:5173/

# 3. Build production bundle
npm run build

# 4. Preview production build
npm run preview


