// Ipil Air & Weather — two keyless Open-Meteo APIs
const LOCATION = { name: "Ipil, Zamboanga Sibugay", latitude: 7.78, longitude: 122.58 };
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const $ = (id) => document.getElementById(id);


let forecastData = null;
let airData = null;
let chartInstances = {};
let selectedRange = 24;

const saved = JSON.parse(localStorage.getItem("ipilAirWeatherCache") || "null");

function makeUrl(base, params) {
  return `${base}?${new URLSearchParams(params).toString()}`;
}
function numberOrDash(value, digits = 0) {
  return Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : "--";
}
function localTimeLabel(iso) {
  return new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
}
function weatherText(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if ([1, 2].includes(code)) return ["Mainly clear / partly cloudy", "🌤️"];
  if (code === 3) return ["Overcast", "☁️"];
  if ([45, 48].includes(code)) return ["Foggy", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Rain showers", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow", "❄️"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈️"];
  return ["Current conditions", "🌤️"];
}
function aqiDescription(value) {
  if (!Number.isFinite(Number(value))) return ["Unavailable", "Air quality data is not available right now.", "#78909c", "#edf2f5"];
  const aqi = Number(value);
  if (aqi <= 50) return ["Good", "Air quality is satisfactory. Enjoy normal outdoor activities.", "#238653", "#e5f7ed"];
  if (aqi <= 100) return ["Moderate", "Air quality is acceptable. Very sensitive people may take extra care.", "#8b7518", "#fff7d8"];
  if (aqi <= 150) return ["Unhealthy for sensitive groups", "Sensitive groups should reduce prolonged outdoor exertion.", "#b56a20", "#fff0df"];
  if (aqi <= 200) return ["Unhealthy", "Consider reducing prolonged outdoor activity.", "#b84449", "#ffeaeb"];
  if (aqi <= 300) return ["Very unhealthy", "Avoid prolonged outdoor exertion and follow local health advice.", "#8c438e", "#f7e9f7"];
  return ["Hazardous", "Avoid outdoor exertion and follow local health advisories.", "#7c3434", "#f8e5e5"];
}

async function loadDashboard() {
  $("footerStatus").textContent = "Loading live data…";
  $("refreshBtn").disabled = true;
  try {
    const common = { latitude: LOCATION.latitude, longitude: LOCATION.longitude, timezone: "Asia/Manila" };
    const forecastUrl = makeUrl(FORECAST_URL, {
      ...common,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      hourly: "temperature_2m,precipitation_probability,wind_speed_10m",
      daily: "uv_index_max,precipitation_probability_max",
      forecast_days: 7
    });
    const airUrl = makeUrl(AIR_URL, {
      ...common,
      hourly: "us_aqi,pm2_5,pm10",
      forecast_days: 7
    });
    // Both requests run in parallel. No API key is required.
    const [forecastResponse, airResponse] = await Promise.all([fetch(forecastUrl), fetch(airUrl)]);
    if (!forecastResponse.ok) throw new Error(`Forecast API returned ${forecastResponse.status}`);
    if (!airResponse.ok) throw new Error(`Air Quality API returned ${airResponse.status}`);
    const [forecast, air] = await Promise.all([forecastResponse.json(), airResponse.json()]);
    if (!forecast.current || !forecast.hourly || !air.hourly) throw new Error("The API response is missing expected data.");
    forecastData = forecast;
    airData = air;
    localStorage.setItem("ipilAirWeatherCache", JSON.stringify({ forecast, air, savedAt: new Date().toISOString() }));
    renderDashboard();
    $("footerStatus").textContent = "Live data updated";
    showToast("Weather and air quality updated!");
  } catch (error) {
    console.error(error);
    if (saved && saved.forecast && saved.air) {
      forecastData = saved.forecast; airData = saved.air;
      renderDashboard();
      $("footerStatus").textContent = "Showing saved data (offline)";
      showToast("Could not reach the APIs. Showing saved data.");
    } else {
      $("footerStatus").textContent = "Unable to load data";
      $("weatherDescription").textContent = "Weather data unavailable";
      showToast("Could not load data. Check your internet connection.");
    }
  } finally {
    $("refreshBtn").disabled = false;
  }
}

function renderDashboard() {
  const c = forecastData.current;
  const [description, icon] = weatherText(c.weather_code);
  $("temperature").textContent = numberOrDash(c.temperature_2m);
  $("weatherIcon").textContent = icon;
  $("weatherDescription").textContent = description;
  $("currentDetails").textContent = `${LOCATION.name} · ${localTimeLabel(c.time)}`;
  $("updatedAt").textContent = `Feels like ${numberOrDash(c.apparent_temperature)}°C · Last API update ${localTimeLabel(c.time)}`;
  $("feelsLike").textContent = `${numberOrDash(c.apparent_temperature)}°C`;
  $("humidity").textContent = `${numberOrDash(c.relative_humidity_2m)}%`;
  $("humidityCard").textContent = `${numberOrDash(c.relative_humidity_2m)}%`;
  $("wind").textContent = `${numberOrDash(c.wind_speed_10m)} km/h`;
  $("windCard").textContent = `${numberOrDash(c.wind_speed_10m)} km/h`;
  $("rainChance").textContent = `${numberOrDash(forecastData.daily.precipitation_probability_max[0])}%`;
  $("uvIndex").textContent = numberOrDash(forecastData.daily.uv_index_max[0], 1);
  $("todayLabel").textContent = new Date().toLocaleDateString("en-PH", { weekday: "long", month: "short", day: "numeric", timeZone: "Asia/Manila" });

  const airIndex = closestIndex(airData.hourly.time, c.time);
  const aqi = airData.hourly.us_aqi[airIndex];
  const pm25 = airData.hourly.pm2_5[airIndex];
  const pm10 = airData.hourly.pm10[airIndex];
  const [status, advice, color, background] = aqiDescription(aqi);
  $("aqi").textContent = numberOrDash(aqi);
  $("aqi").style.color = color;
  $("aqiStatus").textContent = status;
  $("aqiStatus").style.color = color;
  $("aqiStatus").style.background = background;
  $("aqiAdvice").textContent = advice;
  $("pm25").textContent = `${numberOrDash(pm25, 1)} μg/m³`;
  $("pm10").textContent = `${numberOrDash(pm10, 1)} μg/m³`;
  drawCharts();
}
function closestIndex(times, target) {
  const exact = times.indexOf(target);
  if (exact >= 0) return exact;
  const targetTime = new Date(target).getTime();
  let best = 0, difference = Infinity;
  times.forEach((time, index) => {
    const d = Math.abs(new Date(time).getTime() - targetTime);
    if (d < difference) { difference = d; best = index; }
  });
  return best;
}
function chartOptions(yTitle, beginAtZero = false) {
  return {
    responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
    plugins: { legend: { labels: { usePointStyle: true, boxWidth: 7, font: { family: "Nunito", size: 11 } } } },
    scales: {
      x: { ticks: { maxTicksLimit: 8, color: "#8299a9", font: { family: "Nunito", size: 10 } }, grid: { display: false } },
      y: { beginAtZero, title: { display: true, text: yTitle, color: "#8299a9", font: { family: "Nunito", size: 10 } }, ticks: { color: "#8299a9", font: { family: "Nunito", size: 10 } }, grid: { color: "#edf3f7" } }
    }
  };
}
function makeChart(id, config) {
  if (chartInstances[id]) chartInstances[id].destroy();
  chartInstances[id] = new Chart($(id), config);
}
function drawCharts() {
  const f = forecastData.hourly, a = airData.hourly;
  const start = closestIndex(f.time, forecastData.current.time);
  const count = selectedRange;
  const times = f.time.slice(start, start + count);
  const labels = times.map((t, i) => selectedRange === 168 && i % 12 !== 0 ? "" : localTimeLabel(t));
  const temperatures = f.temperature_2m.slice(start, start + count);
  const rain = f.precipitation_probability.slice(start, start + count);
  const wind = f.wind_speed_10m.slice(start, start + count);
  const aqi = times.map(t => a.us_aqi[closestIndex(a.time, t)]);
  const pm25 = times.map(t => a.pm2_5[closestIndex(a.time, t)]);

  makeChart("temperatureChart", { type: "line", data: { labels, datasets: [{ label: "Temperature °C", data: temperatures, borderColor: "#2698d2", backgroundColor: "#2698d222", fill: true, tension: .35, pointRadius: 0, pointHitRadius: 10 }] }, options: chartOptions("°C") });
  makeChart("rainChart", { type: "line", data: { labels, datasets: [
    { label: "Rain chance %", data: rain, borderColor: "#45a9d8", backgroundColor: "#45a9d822", fill: true, tension: .35, pointRadius: 0, yAxisID: "y" },
    { label: "Wind km/h", data: wind, borderColor: "#e8a34b", backgroundColor: "#e8a34b22", tension: .35, pointRadius: 0, yAxisID: "y1" }
  ] }, options: { ...chartOptions("% / km/h"), scales: { ...chartOptions("%").scales, y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { color: "#8299a9" }, title: { display: true, text: "km/h" } } } } });
  makeChart("airChart", { type: "line", data: { labels, datasets: [
    { label: "US AQI", data: aqi, borderColor: "#35a875", backgroundColor: "#35a87520", fill: true, tension: .35, pointRadius: 0, yAxisID: "y" },
    { label: "PM2.5 μg/m³", data: pm25, borderColor: "#9a83d4", backgroundColor: "#9a83d420", tension: .35, pointRadius: 0, yAxisID: "y1" }
  ] }, options: { ...chartOptions("US AQI"), scales: { ...chartOptions("US AQI").scales, y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { color: "#8299a9" }, title: { display: true, text: "μg/m³" } } } } });
}
function showToast(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 3000);
}

$("refreshBtn").addEventListener("click", loadDashboard);
document.querySelectorAll(".range-btn").forEach(button => {
  button.addEventListener("click", () => {
    selectedRange = Number(button.dataset.range);
    document.querySelectorAll(".range-btn").forEach(b => b.classList.toggle("active", b === button));
    if (forecastData && airData) drawCharts();
  });
});

// Load cached information immediately when available, then request fresh API data.
if (saved && saved.forecast && saved.air) {
  forecastData = saved.forecast; airData = saved.air; renderDashboard();
  $("footerStatus").textContent = "Showing saved data · refreshing…";
}
loadDashboard();
