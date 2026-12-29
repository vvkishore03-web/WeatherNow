# WeatherNow – Live Weather Application

**WeatherNow** is a responsive, zero-dependency live weather dashboard built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. It delivers real-time worldwide weather conditions, city disambiguation, local timezone formatting, and a 5-day forecast in a dark-navy glassmorphism interface — with no frameworks, no build tools, and no API keys required.

- **Live Demo:** https://weathernow.vvkishore03.workers.dev
- **GitHub Repository:** https://github.com/vvkishore03-web/WeatherNow
- **Developer:** Vura Venkata Kishore

---

## Project Features

- **Worldwide City Search & Autocomplete:** Debounced live suggestions displaying `City, State/Region, Country` with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- **Duplicate City Disambiguation:** Lists other matching locations when a city name exists in multiple states or countries.
- **Quick City Shortcuts:** One-click buttons for *Bengaluru*, *Hyderabad*, *Kakinada*, *Rajahmundry*, *London*, *Tokyo*, and *New York*.
- **Live Current Weather:** Displays temperature (`°C`), WMO weather condition & custom SVG icon, the city's local date/time via its IANA timezone, and the Open-Meteo API data timestamp.
- **Today's Highlights:** Relative humidity (`%`), 10 m wind speed (`km/h`), apparent temperature (`°C`), and precipitation (`mm`).
- **5-Day Forecast:** Daily maximum and minimum temperatures with weather conditions and icons.
- **Resilient State & Error Handling:** Dedicated loading, empty, and error states for invalid cities, empty searches, HTTP errors, and network failures. Uses `AbortController` and request ID tracking to prevent stale responses from overwriting newer searches, and renders `N/A` instead of fabricated values when API fields are missing.

---

## Technology Stack

- **HTML5:** Semantic landmarks, accessible forms, and ARIA live regions/combobox attributes.
- **CSS3:** Custom properties, CSS Grid & Flexbox, glassmorphism (`backdrop-filter`), `prefers-reduced-motion` support, and responsive breakpoints (`<= 960px` tablet, `<= 640px` mobile).
- **Vanilla JavaScript (ES6+):** `fetch`, `async/await`, `AbortController`, `Intl.DateTimeFormat`, and XSS-safe DOM manipulation (`textContent` / `document.createElement`).
- **Assets:** Lightweight inline & SVG vector graphics (`assets/logo.svg`, `assets/favicon.svg`).
- **Hosting:** Cloudflare Workers (static asset deployment).

---

## System Architecture & Workflow

```text
WeatherNow/
├── assets/
│   ├── favicon.svg      # Browser tab icon
│   └── logo.svg         # Header brand icon
├── index.html           # Semantic HTML5 layout & state containers
├── style.css            # Dark navy gradient, glassmorphism & responsive styles
├── script.js            # Modular Open-Meteo client, state manager & safe DOM renderer
├── .gitignore           # Ignored OS, editor, and log files
└── README.md            # Project documentation
```

**Request & Rendering Workflow:**
1. On initial load, `init()` requests live weather for **Bengaluru** by default.
2. When the user types in `#city-input`, a debounced call queries the Open-Meteo Geocoding API to populate `#city-suggestions`.
3. On form submission, suggestion selection, or quick-city click, `loadWeatherForQuery` / `loadWeatherForLocation` aborts any in-flight request via `AbortController`, increments `activeWeatherRequestId`, and displays the loading state.
4. `fetchGeocodingResults` resolves the city to `latitude` and `longitude`, and `fetchForecastByCoordinates` fetches current weather and 5-day daily forecast data.
5. `renderWeatherDashboard` updates the current weather card, highlights, 5-day forecast grid, and optional disambiguation bar using safe DOM APIs.

---

## Open-Meteo API Integration

WeatherNow uses the free **Open-Meteo** APIs for non-commercial usage (no API key required):

1. **Open-Meteo Geocoding API**
   - Endpoint: `https://geocoding-api.open-meteo.com/v1/search`
   - Parameters: `name`, `count=6`, `language=en`, `format=json`
2. **Open-Meteo Weather Forecast API**
   - Endpoint: `https://api.open-meteo.com/v1/forecast`
   - Parameters: `latitude`, `longitude`, `current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m`, `daily=weather_code,temperature_2m_max,temperature_2m_min`, `timezone=auto`, `forecast_days=5`
   - Note: `current.time` is labelled as an **API data time** because Open-Meteo provides model-derived/interpolated forecast data for the resolved location timezone.

---

## Local Execution Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vvkishore03-web/WeatherNow.git
   cd WeatherNow
   ```
2. **Run with a local static server (Recommended):**
   - **VS Code Live Server:** Right-click `index.html` and select **Open with Live Server**.
   - **Python:** Run `python -m http.server 8000` and open `http://localhost:8000`.
3. **Direct open:** You can also open `index.html` directly in any modern web browser.

---

## Deployment Details (Cloudflare Workers)

- **Platform:** Cloudflare Workers (serving static assets from the project root).
- **Build Step:** None required (pure HTML5, CSS3, and Vanilla JS).
- **Live URL:** https://weathernow.vvkishore03.workers.dev
- **Asset Paths:** All stylesheets, scripts, and SVG icons use relative paths (`style.css`, `script.js`, `assets/logo.svg`, `assets/favicon.svg`), ensuring full compatibility with static edge hosting.

---

## Testing & Verification Summary

### Manually Verified (Actual Android Mobile Phone & Live Deployment)
- Verified the live deployment at `https://weathernow.vvkishore03.workers.dev` on an actual **Android mobile phone**.
- Confirmed responsive mobile layout, readable typography, glassmorphism cards, search functionality, and live weather rendering.

### Automated Static & API Checks Executed
- **JavaScript Syntax:** `node --check script.js` passed (`0` errors).
- **DOM ID Consistency:** Verified all `29` `getElementById` references in `script.js` match `index.html`.
- **Live Open-Meteo API Checks (via Node `fetch`):** Verified Geocoding and 5-day Forecast responses for *Bengaluru*, *Kakinada*, *London*, *Tokyo*, *New York*, *Hyderabad* (duplicate city matches), and *InvalidCityXYZ123* (`0` results).

### Automated Tests Not Executed
- **Automated Headless/DevTools Browser Suite:** Automated Chrome DevTools browser verification could not be executed in the local IDE environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable; browser UI & mobile responsiveness were verified manually on a real Android device instead.

---

## Known Limitations

- Temperatures are displayed in Celsius (`°C`) only (no `°C` / `°F` toggle).
- Forecast is limited to 5 daily cards (no hourly forecast chart).
- Requires an active internet connection to query Open-Meteo APIs (no offline/PWA caching).
- Open-Meteo free API tier is intended for non-commercial usage.

---

## Future Enhancements

- Add a `°C` / `°F` temperature unit toggle with `localStorage` preference persistence.
- Add "Use My Current Location" via the browser Geolocation API.
- Add hourly forecast breakdown and UV index / AQI highlights.
- Add recent search history and favorite cities.
- Add PWA support (service worker + manifest) for installability and cached last-viewed state.

---

## Attribution & Author

- **Developer:** Vura Venkata Kishore
- **Live Weather & Geocoding Data:** [Open-Meteo](https://open-meteo.com/)
