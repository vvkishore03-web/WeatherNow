"use strict";

/* ==========================================================================
   WeatherNow – Phase 2 Script
   Live Weather Application powered by Open-Meteo Geocoding & Forecast APIs
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. API Configuration & Constants
   -------------------------------------------------------------------------- */
const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "Bengaluru";
const SUGGESTION_DEBOUNCE_MS = 300;

/* --------------------------------------------------------------------------
   2. DOM Element References
   -------------------------------------------------------------------------- */
const elements = {
  searchForm: document.getElementById("search-form"),
  cityInput: document.getElementById("city-input"),
  suggestionsList: document.getElementById("city-suggestions"),
  cityChips: document.querySelectorAll(".city-chip"),
  disambiguationBar: document.getElementById("disambiguation-bar"),
  disambiguationList: document.getElementById("disambiguation-list"),
  loadDefaultBtn: document.getElementById("load-default-btn"),
  errorResetBtn: document.getElementById("error-reset-btn"),

  // UI State Containers
  stateLoading: document.getElementById("state-loading"),
  stateEmpty: document.getElementById("state-empty"),
  stateError: document.getElementById("state-error"),
  errorTitle: document.getElementById("error-title"),
  errorMessage: document.getElementById("error-message"),
  dashboard: document.getElementById("weather-dashboard"),

  // Current Weather Card
  currentCity: document.getElementById("current-city"),
  currentRegion: document.getElementById("current-region"),
  currentDate: document.getElementById("current-date"),
  currentIcon: document.getElementById("current-icon"),
  currentTemp: document.getElementById("current-temp"),
  currentDescription: document.getElementById("current-description"),
  currentTimestamp: document.getElementById("current-timestamp"),

  // Weather Highlights
  highlightHumidity: document.getElementById("highlight-humidity"),
  highlightHumidityNote: document.getElementById("highlight-humidity-note"),
  highlightWind: document.getElementById("highlight-wind"),
  highlightWindNote: document.getElementById("highlight-wind-note"),
  highlightFeelsLike: document.getElementById("highlight-feels-like"),
  highlightFeelsNote: document.getElementById("highlight-feels-note"),
  highlightPrecipitation: document.getElementById("highlight-precipitation"),
  highlightPrecipitationNote: document.getElementById("highlight-precipitation-note"),

  // 5-Day Forecast Container
  forecastGrid: document.getElementById("forecast-grid"),
};

/* --------------------------------------------------------------------------
   3. Request State (Prevents Stale Responses from Overwriting Newer Searches)
   -------------------------------------------------------------------------- */
let activeWeatherRequestId = 0;
let weatherAbortController = null;
let suggestionsAbortController = null;
let suggestionDebounceTimer = null;
let activeSuggestionIndex = -1;
let currentSuggestions = [];

/* --------------------------------------------------------------------------
   4. Static Weather Icon SVG Library
   -------------------------------------------------------------------------- */
const WEATHER_ICONS = {
  clear: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
      <g stroke="#FDE047" stroke-width="3" stroke-linecap="round">
        <line x1="32" y1="6" x2="32" y2="12"/>
        <line x1="32" y1="52" x2="32" y2="58"/>
        <line x1="6" y1="32" x2="12" y2="32"/>
        <line x1="52" y1="32" x2="58" y2="32"/>
        <line x1="13.6" y1="13.6" x2="17.9" y2="17.9"/>
        <line x1="46.1" y1="46.1" x2="50.4" y2="50.4"/>
        <line x1="50.4" y1="13.6" x2="46.1" y2="17.9"/>
        <line x1="17.9" y1="46.1" x2="13.6" y2="50.4"/>
      </g>
    </svg>
  `,
  "partly-cloudy": `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="11" fill="#FBBF24"/>
      <path d="M21 48h23a10 10 0 0 0 1.4-19.9A13 13 0 0 0 20.5 24 9.5 9.5 0 0 0 21 48Z" fill="#E2E8F0"/>
    </svg>
  `,
  cloudy: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 46h28a10 10 0 0 0 1.5-19.9A13.5 13.5 0 0 0 21.5 22 10 10 0 0 0 18 46Z" fill="#CBD5E1"/>
    </svg>
  `,
  rain: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 40h28a9.5 9.5 0 0 0 1.4-18.9A13 13 0 0 0 21.8 17 9.5 9.5 0 0 0 18 40Z" fill="#CBD5E1"/>
      <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round">
        <line x1="23" y1="46" x2="20" y2="54"/>
        <line x1="33" y1="46" x2="30" y2="54"/>
        <line x1="43" y1="46" x2="40" y2="54"/>
      </g>
    </svg>
  `,
  storm: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 38h28a9.5 9.5 0 0 0 1.4-18.9A13 13 0 0 0 21.8 15 9.5 9.5 0 0 0 18 38Z" fill="#94A3B8"/>
      <path d="M34 39l-6 10h6l-3 9 10-13h-6l3-6h-4Z" fill="#FBBF24"/>
    </svg>
  `,
  snow: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 40h28a9.5 9.5 0 0 0 1.4-18.9A13 13 0 0 0 21.8 17 9.5 9.5 0 0 0 18 40Z" fill="#E2E8F0"/>
      <g fill="#7DD3FC">
        <circle cx="23" cy="49" r="2.5"/>
        <circle cx="33" cy="52" r="2.5"/>
        <circle cx="43" cy="49" r="2.5"/>
      </g>
    </svg>
  `,
  fog: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 36h28a9 9 0 0 0 1.2-17.9A12.5 12.5 0 0 0 22 14.5 9 9 0 0 0 18 36Z" fill="#CBD5E1"/>
      <g stroke="#94A3B8" stroke-width="3" stroke-linecap="round">
        <line x1="16" y1="43" x2="48" y2="43"/>
        <line x1="20" y1="50" x2="44" y2="50"/>
      </g>
    </svg>
  `,
};

function getWeatherIconSvg(iconKey) {
  return WEATHER_ICONS[iconKey] || WEATHER_ICONS["partly-cloudy"];
}

/* --------------------------------------------------------------------------
   5. Open-Meteo WMO Weather Code Mapper
   -------------------------------------------------------------------------- */
function mapWmoCodeToWeather(code) {
  if (code === null || code === undefined || !Number.isFinite(Number(code))) {
    return { label: "Unavailable", icon: "cloudy" };
  }
  if (code === 0) return { label: "Clear Sky", icon: "clear" };
  if (code === 1) return { label: "Mainly Clear", icon: "partly-cloudy" };
  if (code === 2) return { label: "Partly Cloudy", icon: "partly-cloudy" };
  if (code === 3) return { label: "Overcast", icon: "cloudy" };
  if (code === 45 || code === 48) return { label: "Fog", icon: "fog" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "rain" };
  if (code >= 61 && code <= 67) return { label: "Rain", icon: "rain" };
  if (code >= 71 && code <= 77) return { label: "Snowfall", icon: "snow" };
  if (code >= 80 && code <= 82) return { label: "Rain Showers", icon: "rain" };
  if (code === 85 || code === 86) return { label: "Snow Showers", icon: "snow" };
  if (code >= 95 && code <= 99) return { label: "Thunderstorm", icon: "storm" };
  return { label: "Unavailable", icon: "cloudy" };
}

function isValidNumber(value) {
  return value !== null && value !== undefined && Number.isFinite(Number(value));
}

/* --------------------------------------------------------------------------
   6. Formatting & Highlight Helpers
   -------------------------------------------------------------------------- */
function formatLocationRegion(location) {
  const parts = [location.admin1, location.country].filter(Boolean);
  return parts.join(", ");
}

/**
 * Formats the city's current local date and time using its IANA timezone.
 */
function formatCityLocalDateTime(timeZone) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toLocaleString();
  }
}

/**
 * Formats an Open-Meteo ISO date string (YYYY-MM-DD) for forecast cards.
 */
function formatForecastDayAndDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  const dayName = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(utcDate);

  const shortDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(utcDate);

  return { dayName, shortDate };
}

/**
 * Formats Open-Meteo's current.time string (e.g. "2026-12-29T11:00") safely.
 */
function formatDataTimestamp(isoTimeString, timeZone) {
  if (!isoTimeString) return "API data time unavailable";
  const [datePart, timePart] = isoTimeString.split("T");
  if (!datePart || !timePart) return `API data time: ${isoTimeString}`;

  const { shortDate } = formatForecastDayAndDate(datePart);
  return `API data time: ${shortDate}, ${timePart} (${timeZone || "Local"})`;
}

function getHumidityNote(humidity) {
  if (humidity < 35) return "Dry air";
  if (humidity <= 65) return "Comfortable";
  return "Humid";
}

function getWindNote(windSpeed) {
  if (windSpeed < 12) return "Light breeze";
  if (windSpeed <= 28) return "Moderate wind";
  return "Strong wind";
}

function getPrecipitationNote(precip) {
  return precip > 0 ? "Active precipitation" : "Dry conditions";
}

/* --------------------------------------------------------------------------
   7. UI State Management
   -------------------------------------------------------------------------- */
function setUIState(state, errorDetails = {}) {
  elements.stateLoading.classList.toggle("hidden", state !== "loading");
  elements.stateEmpty.classList.toggle("hidden", state !== "empty");
  elements.stateError.classList.toggle("hidden", state !== "error");
  elements.dashboard.classList.toggle("hidden", state !== "ready");

  if (state === "error") {
    elements.errorTitle.textContent =
      errorDetails.title || "Unable to load weather data";
    elements.errorMessage.textContent =
      errorDetails.message ||
      "Please check the city name or your internet connection and try again.";
  }
}

/* --------------------------------------------------------------------------
   8. Safe DOM Rendering Functions
   -------------------------------------------------------------------------- */
function renderCurrentWeather(location, forecastData) {
  const { current, timezone } = forecastData;
  const weatherInfo = mapWmoCodeToWeather(current.weather_code);

  elements.currentCity.textContent = location.name || "Unknown Location";
  elements.currentRegion.textContent = formatLocationRegion(location) || "Worldwide";
  elements.currentDate.textContent = formatCityLocalDateTime(timezone);
  elements.currentTemp.textContent = isValidNumber(current.temperature_2m)
    ? `${Math.round(current.temperature_2m)}°C`
    : "N/A";
  elements.currentDescription.textContent = weatherInfo.label;
  elements.currentTimestamp.textContent = formatDataTimestamp(current.time, timezone);

  // Uses only internal static SVG strings from WEATHER_ICONS
  elements.currentIcon.innerHTML = getWeatherIconSvg(weatherInfo.icon);
}

function renderHighlights(current) {
  if (isValidNumber(current.relative_humidity_2m)) {
    const humidity = Math.round(current.relative_humidity_2m);
    elements.highlightHumidity.textContent = `${humidity}%`;
    elements.highlightHumidityNote.textContent = getHumidityNote(humidity);
  } else {
    elements.highlightHumidity.textContent = "N/A";
    elements.highlightHumidityNote.textContent = "Unavailable";
  }

  if (isValidNumber(current.wind_speed_10m)) {
    const wind = Math.round(current.wind_speed_10m);
    elements.highlightWind.textContent = `${wind} km/h`;
    elements.highlightWindNote.textContent = getWindNote(wind);
  } else {
    elements.highlightWind.textContent = "N/A";
    elements.highlightWindNote.textContent = "Unavailable";
  }

  if (isValidNumber(current.apparent_temperature)) {
    const feelsLike = Math.round(current.apparent_temperature);
    elements.highlightFeelsLike.textContent = `${feelsLike}°C`;
    elements.highlightFeelsNote.textContent = "Apparent temperature";
  } else {
    elements.highlightFeelsLike.textContent = "N/A";
    elements.highlightFeelsNote.textContent = "Unavailable";
  }

  if (isValidNumber(current.precipitation)) {
    const precipNum = Number(current.precipitation);
    elements.highlightPrecipitation.textContent = `${precipNum.toFixed(1)} mm`;
    elements.highlightPrecipitationNote.textContent = getPrecipitationNote(precipNum);
  } else {
    elements.highlightPrecipitation.textContent = "N/A";
    elements.highlightPrecipitationNote.textContent = "Unavailable";
  }
}

function renderForecast(daily) {
  elements.forecastGrid.textContent = "";
  const fragment = document.createDocumentFragment();
  const daysCount = Math.min(daily.time.length, 5);

  for (let i = 0; i < daysCount; i += 1) {
    const { dayName, shortDate } = formatForecastDayAndDate(daily.time[i]);
    const wmoCode = Array.isArray(daily.weather_code) ? daily.weather_code[i] : null;
    const weatherInfo = mapWmoCodeToWeather(wmoCode);
    const rawMax = Array.isArray(daily.temperature_2m_max)
      ? daily.temperature_2m_max[i]
      : null;
    const rawMin = Array.isArray(daily.temperature_2m_min)
      ? daily.temperature_2m_min[i]
      : null;
    const maxText = isValidNumber(rawMax) ? `${Math.round(rawMax)}°` : "N/A";
    const minText = isValidNumber(rawMin) ? `${Math.round(rawMin)}°` : "N/A";

    const card = document.createElement("article");
    card.className = "forecast-card";
    card.setAttribute(
      "aria-label",
      `${dayName} ${shortDate}: ${weatherInfo.label}, high ${maxText}, low ${minText}`
    );

    const dayEl = document.createElement("span");
    dayEl.className = "forecast-day";
    dayEl.textContent = dayName;

    const dateEl = document.createElement("span");
    dateEl.className = "forecast-date";
    dateEl.textContent = shortDate;

    const iconWrap = document.createElement("div");
    iconWrap.className = "forecast-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML = getWeatherIconSvg(weatherInfo.icon);

    const condEl = document.createElement("span");
    condEl.className = "forecast-condition";
    condEl.textContent = weatherInfo.label;

    const tempsEl = document.createElement("div");
    tempsEl.className = "forecast-temps";

    const highEl = document.createElement("span");
    highEl.className = "temp-high";
    highEl.textContent = maxText;

    const lowEl = document.createElement("span");
    lowEl.className = "temp-low";
    lowEl.textContent = minText;

    tempsEl.append(highEl, lowEl);
    card.append(dayEl, dateEl, iconWrap, condEl, tempsEl);
    fragment.appendChild(card);
  }

  elements.forecastGrid.appendChild(fragment);
}

function renderDisambiguationBar(otherLocations) {
  elements.disambiguationList.textContent = "";

  if (!otherLocations || otherLocations.length === 0) {
    elements.disambiguationBar.classList.add("hidden");
    return;
  }

  otherLocations.forEach((loc) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-chip";
    const regionText = formatLocationRegion(loc);
    btn.textContent = regionText ? `${loc.name}, ${regionText}` : loc.name;
    btn.addEventListener("click", () => {
      elements.cityInput.value = loc.name;
      loadWeatherForLocation(loc, []);
    });
    elements.disambiguationList.appendChild(btn);
  });

  elements.disambiguationBar.classList.remove("hidden");
}

function renderWeatherDashboard(location, forecastData, otherLocations = []) {
  renderCurrentWeather(location, forecastData);
  renderHighlights(forecastData.current);
  renderForecast(forecastData.daily);
  renderDisambiguationBar(otherLocations);
  setUIState("ready");
}

/* --------------------------------------------------------------------------
   9. Open-Meteo API Calls (Geocoding + Weather Forecast)
   -------------------------------------------------------------------------- */
async function fetchGeocodingResults(cityQuery, signal) {
  const params = new URLSearchParams({
    name: cityQuery,
    count: "6",
    language: "en",
    format: "json",
  });

  const response = await fetch(`${GEOCODING_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Geocoding service error (HTTP ${response.status}).`);
  }

  const data = await response.json();
  return Array.isArray(data.results) ? data.results : [];
}

async function fetchForecastByCoordinates(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "5",
  });

  const response = await fetch(`${FORECAST_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Weather forecast service error (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (
    !data.current ||
    !data.daily ||
    !Array.isArray(data.daily.time) ||
    data.daily.time.length === 0
  ) {
    throw new Error("Weather data is unavailable for this location.");
  }

  return data;
}

/* --------------------------------------------------------------------------
   10. Weather Loading Orchestration (Race-Safe)
   -------------------------------------------------------------------------- */
function startNewWeatherRequest() {
  activeWeatherRequestId += 1;
  if (weatherAbortController) {
    weatherAbortController.abort();
  }
  weatherAbortController = new AbortController();
  return {
    requestId: activeWeatherRequestId,
    signal: weatherAbortController.signal,
  };
}

function handleWeatherError(error) {
  if (error.name === "AbortError") {
    return;
  }

  elements.disambiguationBar.classList.add("hidden");

  if (error instanceof TypeError) {
    setUIState("error", {
      title: "Network connection error",
      message:
        "Unable to reach Open-Meteo. Please check your internet connection and try again.",
    });
    return;
  }

  setUIState("error", {
    title: error.title || "Unable to load weather data",
    message: error.message || "Something went wrong while fetching live weather.",
  });
}

async function loadWeatherForLocation(location, otherLocations = []) {
  closeSuggestions();
  const { requestId, signal } = startNewWeatherRequest();
  setUIState("loading");

  try {
    const forecastData = await fetchForecastByCoordinates(
      location.latitude,
      location.longitude,
      signal
    );

    if (requestId !== activeWeatherRequestId) return;
    renderWeatherDashboard(location, forecastData, otherLocations);
  } catch (error) {
    if (requestId !== activeWeatherRequestId) return;
    handleWeatherError(error);
  }
}

async function loadWeatherForQuery(rawQuery) {
  const query = rawQuery.trim();
  closeSuggestions();

  if (!query) {
    elements.disambiguationBar.classList.add("hidden");
    setUIState("empty");
    return;
  }

  const { requestId, signal } = startNewWeatherRequest();
  setUIState("loading");

  try {
    const locations = await fetchGeocodingResults(query, signal);
    if (requestId !== activeWeatherRequestId) return;

    if (locations.length === 0) {
      const notFoundError = new Error(
        `No matching city found for "${query}". Please check the spelling or try another city.`
      );
      notFoundError.title = "City not found";
      throw notFoundError;
    }

    const [primaryLocation, ...otherLocations] = locations;
    const forecastData = await fetchForecastByCoordinates(
      primaryLocation.latitude,
      primaryLocation.longitude,
      signal
    );

    if (requestId !== activeWeatherRequestId) return;
    renderWeatherDashboard(primaryLocation, forecastData, otherLocations.slice(0, 4));
  } catch (error) {
    if (requestId !== activeWeatherRequestId) return;
    handleWeatherError(error);
  }
}

/* --------------------------------------------------------------------------
   11. Live City Suggestions Dropdown (Handles Duplicate City Names)
   -------------------------------------------------------------------------- */
function closeSuggestions() {
  currentSuggestions = [];
  activeSuggestionIndex = -1;
  elements.suggestionsList.textContent = "";
  elements.suggestionsList.classList.add("hidden");
  elements.cityInput.setAttribute("aria-expanded", "false");
  elements.cityInput.removeAttribute("aria-activedescendant");
}

function renderSuggestions(locations) {
  elements.suggestionsList.textContent = "";
  currentSuggestions = locations;
  activeSuggestionIndex = -1;

  if (locations.length === 0) {
    closeSuggestions();
    return;
  }

  locations.forEach((loc, index) => {
    const li = document.createElement("li");
    li.id = `city-suggestion-${index}`;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", "false");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion-item";
    button.dataset.index = String(index);

    const mainSpan = document.createElement("span");
    mainSpan.className = "suggestion-main";
    mainSpan.textContent = loc.name;

    const metaSpan = document.createElement("span");
    metaSpan.className = "suggestion-meta";
    metaSpan.textContent = formatLocationRegion(loc);

    button.append(mainSpan, metaSpan);
    button.addEventListener("click", () => {
      elements.cityInput.value = loc.name;
      loadWeatherForLocation(loc, []);
    });

    li.appendChild(button);
    elements.suggestionsList.appendChild(li);
  });

  elements.suggestionsList.classList.remove("hidden");
  elements.cityInput.setAttribute("aria-expanded", "true");
}

function updateActiveSuggestionHighlight() {
  const buttons = elements.suggestionsList.querySelectorAll(".suggestion-item");
  buttons.forEach((btn, idx) => {
    const isActive = idx === activeSuggestionIndex;
    btn.classList.toggle("is-active", isActive);
    btn.parentElement.setAttribute("aria-selected", String(isActive));
    if (isActive) {
      elements.cityInput.setAttribute("aria-activedescendant", btn.parentElement.id);
    }
  });
}

async function handleCityInputChange() {
  const query = elements.cityInput.value.trim();

  if (suggestionDebounceTimer) {
    clearTimeout(suggestionDebounceTimer);
  }

  if (query.length < 2) {
    if (suggestionsAbortController) {
      suggestionsAbortController.abort();
    }
    closeSuggestions();
    return;
  }

  suggestionDebounceTimer = setTimeout(async () => {
    if (suggestionsAbortController) {
      suggestionsAbortController.abort();
    }
    suggestionsAbortController = new AbortController();

    try {
      const results = await fetchGeocodingResults(
        query,
        suggestionsAbortController.signal
      );
      renderSuggestions(results);
    } catch (error) {
      if (error.name !== "AbortError") {
        closeSuggestions();
      }
    }
  }, SUGGESTION_DEBOUNCE_MS);
}

/* --------------------------------------------------------------------------
   12. Event Listeners & Initialization
   -------------------------------------------------------------------------- */
function handleSearchSubmit(event) {
  event.preventDefault();

  if (
    activeSuggestionIndex >= 0 &&
    currentSuggestions[activeSuggestionIndex]
  ) {
    const chosen = currentSuggestions[activeSuggestionIndex];
    elements.cityInput.value = chosen.name;
    loadWeatherForLocation(chosen, []);
    return;
  }

  loadWeatherForQuery(elements.cityInput.value);
}

function handleInputKeydown(event) {
  if (elements.suggestionsList.classList.contains("hidden")) {
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeSuggestionIndex =
      (activeSuggestionIndex + 1) % currentSuggestions.length;
    updateActiveSuggestionHighlight();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeSuggestionIndex =
      activeSuggestionIndex <= 0
        ? currentSuggestions.length - 1
        : activeSuggestionIndex - 1;
    updateActiveSuggestionHighlight();
  } else if (event.key === "Escape") {
    closeSuggestions();
  }
}

function init() {
  elements.searchForm.addEventListener("submit", handleSearchSubmit);
  elements.cityInput.addEventListener("input", handleCityInputChange);
  elements.cityInput.addEventListener("keydown", handleInputKeydown);

  // Close suggestions when clicking outside the search box
  document.addEventListener("click", (event) => {
    if (!elements.searchForm.contains(event.target)) {
      closeSuggestions();
    }
  });

  // Quick city buttons
  elements.cityChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const city = chip.dataset.city || "";
      elements.cityInput.value = city;
      loadWeatherForQuery(city);
    });
  });

  // Empty & Error state reset buttons
  elements.loadDefaultBtn.addEventListener("click", () => {
    elements.cityInput.value = DEFAULT_CITY;
    loadWeatherForQuery(DEFAULT_CITY);
  });

  elements.errorResetBtn.addEventListener("click", () => {
    elements.cityInput.value = DEFAULT_CITY;
    loadWeatherForQuery(DEFAULT_CITY);
  });

  // Load Bengaluru live weather by default on startup
  loadWeatherForQuery(DEFAULT_CITY);
}

document.addEventListener("DOMContentLoaded", init);
