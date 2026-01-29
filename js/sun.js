const sunTimesContent = document.getElementById("sun-times-content");
let sunTimesHeaderSelection = document.querySelector(
  "#sun-times-view .view-header-selection",
);

export function updateSunTimesHeader(
  countryCode,
  countryName,
  flagUrl,
  cityName,
) {
  if (!sunTimesHeaderSelection)
    sunTimesHeaderSelection = document.querySelector(
      "#sun-times-view .view-header-selection",
    );

  if (sunTimesHeaderSelection) {
    sunTimesHeaderSelection.innerHTML = `
      <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
        <span>${countryName}</span>
        <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
        <span class="selection-city">${cityName}</span>
      </div>
    `;
  }
}

export function clearSunTimesView() {
  if (!sunTimesHeaderSelection)
    sunTimesHeaderSelection = document.querySelector(
      "#sun-times-view .view-header-selection",
    );

  if (sunTimesHeaderSelection) {
    sunTimesHeaderSelection.innerHTML = "";
  }

  if (sunTimesContent) {
    sunTimesContent.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
            <div class="empty-icon"><i class="fa-solid fa-sun"></i></div>
            <h2 style="color: #1E293B; margin-bottom: 10px; font-weight: 700;">No City Selected</h2>
            <p style="color: #64748B; margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                Select a country and city from the dashboard to see sunrise and sunset times
            </p>
            <button onclick="navigateToDashboard()" class="btn-primary">
                <i class="fa-solid fa-globe"></i> Go to Dashboard
            </button>
        </div>
    `;
  }
}

export async function updateSunTimesView(
  countryCode,
  countryName,
  flagUrl,
  cityName = "Main City",
  showLoading = true,
) {
  if (!sunTimesHeaderSelection)
    sunTimesHeaderSelection = document.querySelector(
      "#sun-times-view .view-header-selection",
    );
  if (!sunTimesContent || !sunTimesHeaderSelection) return;

  const loadingOverlay = document.getElementById("loading-overlay");
  if (showLoading && loadingOverlay) {
    const loadingText = loadingOverlay.querySelector(".loading-content p");
    if (loadingText) loadingText.textContent = "Loading Sun Times...";
    loadingOverlay.classList.remove("hidden");
  }

  sunTimesHeaderSelection.innerHTML = `
        <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
            <span>${countryName}</span>
            <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
            <span class="selection-city">${cityName}</span>
        </div>
    `;

  sunTimesContent.innerHTML = "";

  try {
    const { lat, lon } = await getCoordinates(cityName, countryName);

    const today = new Date();
    const dateStr = today.toISOString().split("T")[0];

    const sunData = await fetchSunTimes(lat, lon, dateStr);

    updateSunTimesUI(sunData, cityName, countryName, today);

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  } catch (error) {
    console.error("Sun times fetch error:", error);
    sunTimesContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; color: #ef4444; padding: 40px;">Failed to load sun times data. Please check your connection.</div>';
    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  }
}

async function getCoordinates(cityName, countryName) {
  const query = `${cityName},${countryName}`;
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
  );
  const data = await response.json();
  if (data.length > 0) {
    return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  } else {
    throw new Error("Location not found");
  }
}

async function fetchSunTimes(lat, lon, date) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&timezone=auto&forecast_days=1`,
  );
  const data = await response.json();

  if (data.daily) {
    const sunrise = new Date(data.daily.sunrise[0]);
    const sunset = new Date(data.daily.sunset[0]);
    const dayLengthMs = sunset.getTime() - sunrise.getTime();
    const hours = Math.floor(dayLengthMs / (1000 * 60 * 60));
    const minutes = Math.floor((dayLengthMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((dayLengthMs % (1000 * 60)) / 1000);

    return {
      sunrise: data.daily.sunrise[0],
      sunset: data.daily.sunset[0],
      solar_noon: new Date(
        (sunrise.getTime() + sunset.getTime()) / 2,
      ).toISOString(),
      day_length: `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
    };
  } else {
    throw new Error("Failed to fetch sun times");
  }
}

function updateSunTimesUI(sunData, cityName, countryName, date) {
  const sunrise = new Date(sunData.sunrise);
  const sunset = new Date(sunData.sunset);
  const solarNoon = new Date(sunData.solar_noon);
  const dayLength = sunData.day_length;

  const dawnOffset = 30 * 60 * 1000;
  const duskOffset = 30 * 60 * 1000;
  const dawn = new Date(sunrise.getTime() - dawnOffset);
  const dusk = new Date(sunset.getTime() + duskOffset);

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const totalDayMs = 24 * 60 * 60 * 1000;
  const dayLengthMs =
    parseInt(dayLength.split(":")[0]) * 3600000 +
    parseInt(dayLength.split(":")[1]) * 60000 +
    parseInt(dayLength.split(":")[2]) * 1000;
  const daylightPercentage = ((dayLengthMs / totalDayMs) * 100).toFixed(1);
  const darknessHours = Math.floor((totalDayMs - dayLengthMs) / 3600000);
  const darknessMinutes = Math.floor(
    ((totalDayMs - dayLengthMs) % 3600000) / 60000,
  );

  const [hours, minutes, seconds] = dayLength.split(":");
  const formattedDayLength = `${hours}h ${minutes}m`;

  const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
  const dateDisplay = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  sunTimesContent.innerHTML = `
        <div class="sun-main-card">
            <div class="sun-main-header">
                <div class="sun-location">
                    <h2><i class="fa-solid fa-location-dot"></i> ${cityName}</h2>
                    <p>Sun times for your selected location</p>
                </div>
                <div class="sun-date-display">
                    <div class="date">${dateDisplay}</div>
                    <div class="day">${dayName}</div>
                </div>
            </div>

            <div class="sun-times-grid">
                <div class="sun-time-card dawn">
                    <div class="icon"><i class="fa-solid fa-moon"></i></div>
                    <div class="label">Dawn</div>
                    <div class="time">${formatTime(dawn)}</div>
                    <div class="sub-label">Civil Twilight</div>
                </div>
                <div class="sun-time-card sunrise">
                    <div class="icon"><i class="fa-solid fa-sun"></i></div>
                    <div class="label">Sunrise</div>
                    <div class="time">${formatTime(sunrise)}</div>
                    <div class="sub-label">Golden Hour Start</div>
                </div>
                <div class="sun-time-card noon">
                    <div class="icon"><i class="fa-solid fa-sun"></i></div>
                    <div class="label">Solar Noon</div>
                    <div class="time">${formatTime(solarNoon)}</div>
                    <div class="sub-label">Sun at Highest</div>
                </div>
                <div class="sun-time-card sunset">
                    <div class="icon"><i class="fa-solid fa-sun"></i></div>
                    <div class="label">Sunset</div>
                    <div class="time">${formatTime(sunset)}</div>
                    <div class="sub-label">Golden Hour End</div>
                </div>
                <div class="sun-time-card dusk">
                    <div class="icon"><i class="fa-solid fa-moon"></i></div>
                    <div class="label">Dusk</div>
                    <div class="time">${formatTime(dusk)}</div>
                    <div class="sub-label">Civil Twilight</div>
                </div>
                <div class="sun-time-card daylight">
                    <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
                    <div class="label">Day Length</div>
                    <div class="time">${formattedDayLength}</div>
                    <div class="sub-label">Total Daylight</div>
                </div>
            </div>
        </div>

        <div class="day-length-card">
            <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
            <div class="day-progress">
                <div class="day-progress-bar">
                    <div class="day-progress-fill" style="width: ${daylightPercentage}%"></div>
                </div>
            </div>
            <div class="day-length-stats">
                <div class="day-stat">
                    <div class="value">${formattedDayLength}</div>
                    <div class="label">Daylight</div>
                </div>
                <div class="day-stat">
                    <div class="value">${daylightPercentage}%</div>
                    <div class="label">of 24 Hours</div>
                </div>
                <div class="day-stat">
                    <div class="value">${darknessHours}h ${darknessMinutes}m</div>
                    <div class="label">Darkness</div>
                </div>
            </div>
        </div>
    `;
}

clearSunTimesView();
