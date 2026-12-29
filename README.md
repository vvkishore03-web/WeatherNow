# WeatherNow – Live Weather Application

A clean, modern, and responsive live weather dashboard built with **HTML5**, **CSS3**, and **Vanilla JavaScript** — with zero frameworks, zero build tools, and zero API keys.

---

## Project Overview

WeatherNow lets users search for any city worldwide, select from matching locations when duplicate city names exist, and view current weather conditions alongside a 5-day forecast in a dark-navy glassmorphism interface.

---

## Features

- **Worldwide City Search & Autocomplete:** Live debounced suggestions displaying `City, State/Region, Country` with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- **Duplicate City Disambiguation:** Automatically lists other matching locations when a city name exists in multiple regions or countries.
- **Quick City Shortcuts:** One-click buttons for *Bengaluru*, *Hyderabad*, *Kakinada*, *Rajahmundry*, *London*, *Tokyo*, and *New York*.
- **Live Current Weather:** Temperature (°C), WMO weather condition & custom SVG icon, city local date/time via its IANA timezone, and the Open-Meteo API data timestamp.
- **Today's Highlights:** Relative humidity (`%`), 10 m wind speed (`km/h`), apparent temperature (`°C`), and precipitation (`mm`).
- **5-Day Forecast:** Daily high/low temperatures and weather conditions.
- **Resilient State & Error Handling:** Dedicated loading, empty, and error states for invalid cities, empty searches, HTTP errors, and network failures; `AbortController` + request ID tracking prevent stale responses from overwriting newer searches; missing numeric API fields render as `N/A` instead of fabricated values.

---

## Technology Stack

- **HTML5** (semantic landmarks, ARIA attributes, accessible forms)
- **CSS3** (custom properties, CSS Grid/Flexbox, glassmorphism, `prefers-reduced-motion`, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (`fetch`, `async/await`, `AbortController`, `Intl.DateTimeFormat`, safe DOM manipulation)
- **Static Assets:** Inline & SVG vector icons (`assets/logo.svg`, `assets/favicon.svg`)

---

## Architecture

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

**Data Flow:**
1. User submits a query, clicks a quick city button, or picks an autocomplete suggestion.
2. `loadWeatherForQuery` / `loadWeatherForLocation` cancels any previous in-flight `fetch` via `AbortController` and shows the loading state.
3. `fetchGeocodingResults` resolves the city name to `latitude` and `longitude`.
4. `fetchForecastByCoordinates` retrieves `current`, `daily`, and `timezone` data from Open-Meteo.
5. `renderWeatherDashboard` updates the DOM safely using `.textContent` and `document.createElement`.

---

## API Details

WeatherNow uses the free **Open-Meteo** APIs for non-commercial usage (no API key required):

1. **Open-Meteo Geocoding API:** `https://geocoding-api.open-meteo.com/v1/search`
   - Query params: `name`, `count=6`, `language=en`, `format=json`.
2. **Open-Meteo Weather Forecast API:** `https://api.open-meteo.com/v1/forecast`
   - Query params: `latitude`, `longitude`, `current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m`, `daily=weather_code,temperature_2m_max,temperature_2m_min`, `timezone=auto`, `forecast_days=5`.
   - Note: Open-Meteo timestamps (`current.time`) represent model-derived API data timestamps for the resolved location timezone.

---

## How to Run Locally

1. **Static Server (Recommended):**
   - **VS Code Live Server:** Right-click `index.html` and choose **Open with Live Server**.
   - **Python:** Run `python -m http.server 8000` inside `WeatherNow/` and open `http://localhost:8000`.
2. **Direct File:** Open `index.html` directly in a modern browser.

---

## Testing Instructions

1. **Default Load:** Open the app and confirm **Bengaluru** loads automatically with current weather, 4 highlights, and 5 forecast cards.
2. **City Search & Quick Buttons:** Click **Kakinada**, **Hyderabad**, **London**, **Tokyo**, and **New York**; also type a city (e.g., `Hyderabad` or `Springfield`) to verify duplicate-city suggestions and keyboard navigation.
3. **Error & Empty States:** Submit an empty search (shows empty state) and an invalid city such as `InvalidCityXYZ123` (shows `"City not found"` error state).
4. **Rapid Searches:** Click multiple quick-city buttons rapidly; confirm the final clicked city wins without flickering older results.
5. **Responsive & Console Check:** Open Browser DevTools (`F12`) → Console (verify 0 errors) and Device Toolbar (verify 375px mobile, 768px tablet, and 1280px desktop have no horizontal overflow).

---

## Limitations

- Temperatures are displayed in Celsius (`°C`) only (no `°C`/`°F` toggle).
- Forecast is limited to 5 daily cards (no hourly chart).
- Requires an active internet connection to reach Open-Meteo APIs (offline caching / PWA is not implemented).
- Intended for non-commercial usage under Open-Meteo's free API terms.

---

## Attribution & Author

- **Developer:** Vura Venkata Kishore
- **Weather & Geocoding Data:** [Open-Meteo](https://open-meteo.com/)
