# Ipil Air & Weather

A responsive weather and air-quality dashboard for Ipil, Zamboanga Sibugay, built with HTML, CSS and vanilla JavaScript.

## Features
- Live weather forecast from the Open-Meteo Forecast API
- Air quality information from the Open-Meteo Air Quality API
- Three interactive Chart.js charts
- 24-hour, 48-hour and 7-day chart ranges
- Responsive desktop and mobile layout
- Local Storage cache for previously loaded API data
- Refresh button and offline fallback
- No API key required

## APIs and example request URLs

Coordinates used: latitude `7.78`, longitude `122.58`; timezone `Asia/Manila`.

**API 1 — Open-Meteo Forecast API**

Example request URL:
https://api.open-meteo.com/v1/forecast?latitude=7.78&longitude=122.58&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,wind_speed_10m&daily=uv_index_max,precipitation_probability_max&forecast_days=7&timezone=Asia%2FManila

Arrays used: `current`, `hourly.time`, `hourly.temperature_2m`, `hourly.precipitation_probability`, `hourly.wind_speed_10m`, `daily.uv_index_max`, and `daily.precipitation_probability_max`.

**API 2 — Open-Meteo Air Quality API**

Example request URL:
https://air-quality-api.open-meteo.com/v1/air-quality?latitude=7.78&longitude=122.58&hourly=us_aqi,pm2_5,pm10&forecast_days=7&timezone=Asia%2FManila

Arrays used: `hourly.time`, `hourly.us_aqi`, `hourly.pm2_5`, and `hourly.pm10`.

Both APIs are public and keyless. The app sends requests from the browser with `fetch()`.

## Charts and reasons
1. **Temperature forecast (line chart):** shows hourly temperature changes so residents can plan outdoor activities.
2. **Rain probability and wind speed (two-series line chart):** helps users consider both rain and wind before travelling or working outdoors.
3. **Air quality trend (two-series line chart):** compares US AQI with PM2.5 to help users understand changing air conditions.

The charts use hourly forecast values from both APIs. Air-quality timestamps are matched to forecast timestamps using the closest available hour.

## Data transformation
- API timestamps are converted to readable local time labels.
- The current air-quality reading is matched to the forecast's current timestamp.
- Missing or non-numeric values display as `--`.
- Chart datasets are sliced according to the selected 24-hour, 48-hour or 7-day range.
- AQI values are converted into simple health categories and advisory text.

## Local storage
The latest successful forecast and air-quality API responses are saved in the browser's `localStorage` under `ipilAirWeatherCache`. When the network is unavailable, the app attempts to display the saved response. The cache is stored only in that browser on that device.

## Run locally
1. Download and extract the ZIP file.
2. Open the `ipil-air-weather` folder.
3. Open `index.html` in a modern browser, or use VS Code Live Server.
4. Connect to the internet to load the APIs and Chart.js CDN.
5. Press **Refresh** to request updated information.

## Deploy on Vercel
1. Create a GitHub repository and upload the files in this folder.
2. Sign in to Vercel using GitHub.
3. Select **Add New → Project** and import your repository.
4. Keep the framework preset as **Other**.
5. Leave the build command and output directory empty/default for this static site.
6. Click **Deploy**.
7. Open the generated live URL on desktop and phone.

## Notes
- The coordinates are an approximate location for Ipil. Update `LOCATION` in `app.js` if your instructor provides different coordinates.
- Weather and air-quality values are modelled estimates from Open-Meteo, not a substitute for official local warnings or monitoring stations.
- Chart.js is loaded from jsDelivr CDN, so charts need an internet connection.
