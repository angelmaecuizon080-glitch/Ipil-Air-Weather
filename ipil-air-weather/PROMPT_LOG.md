# Prompt Log — Ipil Air & Weather

## Project request
Build an Ipil Air & Weather web app using HTML, CSS and JavaScript, with a cloud-and-sky design, responsive desktop and mobile interfaces, local data storage, complete code and step-by-step instructions.

## Implementation decisions
- Use Open-Meteo Forecast API for weather data.
- Use Open-Meteo Air Quality API for air-quality data.
- Use Ipil, Zamboanga Sibugay as the default location.
- Use Chart.js for three interactive charts.
- Use browser Local Storage to cache the latest successful API responses.
- Provide 24-hour, 48-hour and 7-day chart range controls.
- Build a responsive cloud-sky visual theme.

## Data and transformation
- Read hourly and daily arrays returned by the APIs.
- Match air-quality timestamps to forecast timestamps.
- Format timestamps for Asia/Manila.
- Derive a plain-language air-quality category and advisory from US AQI.
- Display placeholders when values are missing.

## Testing checklist
- [ ] Open `index.html` with internet access.
- [ ] Confirm both API requests return data.
- [ ] Confirm current weather and air-quality values appear.
- [ ] Confirm all three charts render.
- [ ] Switch between 24H, 48H and 7 DAYS.
- [ ] Press Refresh and confirm updated data loads.
- [ ] Reload while offline and check whether saved data appears.
- [ ] Test desktop and mobile layouts.
- [ ] Deploy to Vercel and test the live URL.
