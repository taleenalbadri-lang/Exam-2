const weatherContent = document.getElementById("weather-content");
let weatherHeaderSelection = document.querySelector(
  "#weather-view .view-header-selection",
);

export function clearWeatherView() {
  if (!weatherHeaderSelection)
    weatherHeaderSelection = document.querySelector(
      "#weather-view .view-header-selection",
    );

  if (weatherHeaderSelection) {
    weatherHeaderSelection.innerHTML = "";
  }

  if (weatherContent) {
    weatherContent.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
            <div class="empty-icon"><i class="fa-solid fa-cloud-sun"></i></div>
            <h2 style="color: #1E293B; margin-bottom: 10px; font-weight: 700;">No City Selected</h2>
            <p style="color: #64748B; margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                Select a country and city from the dashboard to see the weather forecast
            </p>
            <button onclick="navigateToDashboard()" class="btn-primary">
                <i class="fa-solid fa-globe"></i> Go to Dashboard
            </button>
        </div>
    `;
  }
}

export async function updateWeatherView(
  countryCode,
  countryName,
  flagUrl,
  cityName = "Main City",
  showLoading = true,
) {
  if (!weatherHeaderSelection)
    weatherHeaderSelection = document.querySelector(
      "#weather-view .view-header-selection",
    );
  if (!weatherContent || !weatherHeaderSelection) return;

  const loadingOverlay = document.getElementById("loading-overlay");
  if (showLoading && loadingOverlay) {
    const loadingText = loadingOverlay.querySelector(".loading-content p");
    if (loadingText) loadingText.textContent = "Loading Weather...";
    loadingOverlay.classList.remove("hidden");
  }

  weatherHeaderSelection.innerHTML = `
        <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
            <span>${countryName}</span>
            <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
            <span class="selection-city">${cityName}</span>
        </div>
    `;

  weatherContent.innerHTML =
    '<div style="grid-column: 1/-1; text-align: center; color: #64748B; padding: 40px;">Loading weather data...</div>';

  try {
    const { lat, lon } = await getCoordinates(cityName, countryName);

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,precipitation_probability&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`,
    );
    const weatherData = await weatherResponse.json();

    const transformedData = transformWeatherData(weatherData);

    updateWeatherUI(transformedData, cityName, countryName);

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  } catch (error) {
    console.error("Weather fetch error:", error);
    weatherContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; color: #ef4444; padding: 40px;">Failed to load weather data. Please check your connection.</div>';
    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  }
}

function getWeatherDesc(code) {
  const descriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return descriptions[code] || "Unknown";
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

function transformWeatherData(weatherData) {
  const current = weatherData.current;
  const daily = weatherData.daily;
  const hourly = weatherData.hourly;

  const currentCondition = [
    {
      temp_C: Math.round(current.temperature_2m),
      FeelsLikeC: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      windspeedKmph: Math.round(current.wind_speed_10m),
      uvIndex: "N/A",
      weatherDesc: [{ value: getWeatherDesc(current.weather_code) }],
    },
  ];

  const weather = daily.time.map((date, index) => ({
    maxtempC: Math.round(daily.temperature_2m_max[index]),
    mintempC: Math.round(daily.temperature_2m_min[index]),
    hourly: hourly.temperature_2m
      .slice(index * 24, (index + 1) * 24)
      .map((temp, h) => ({
        time: (h * 100).toString(),
        tempC: Math.round(temp),
        weatherDesc: [
          { value: getWeatherDesc(hourly.weather_code[index * 24 + h]) },
        ],
        chanceofrain: hourly.precipitation_probability[index * 24 + h],
      })),
  }));

  return {
    current_condition: currentCondition,
    weather: weather,
  };
}

function updateWeatherUI(data, cityName, countryName) {
  if (!data || !data.current_condition || !data.weather) {
    weatherContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #64748B;">Weather data not available for this location.</div>';
    return;
  }

  const current = data.current_condition[0];
  const today = data.weather[0];
  const tomorrow = data.weather[1];
  const dayAfter = data.weather[2];

  const now = new Date();
  const currentDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const getWeatherIcon = (weatherDesc) => {
    const desc = weatherDesc.toLowerCase();
    if (desc.includes("sunny") || desc.includes("clear")) return "fa-sun";
    if (desc.includes("cloud")) return "fa-cloud";
    if (desc.includes("rain")) return "fa-cloud-rain";
    if (desc.includes("snow")) return "fa-snowflake";
    if (desc.includes("thunder")) return "fa-bolt";
    return "fa-cloud-sun";
  };

  const currentIcon = getWeatherIcon(current.weatherDesc[0].value);

  weatherContent.innerHTML = `
        <!-- Current Weather Hero -->
        <div class="weather-hero-card weather-sunny">
            <div class="weather-location">
                <i class="fa-solid fa-location-dot"></i>
                <span>${cityName}</span>
                <span class="weather-time">${currentDate}</span>
            </div>
            <div class="weather-hero-main">
                <div class="weather-hero-left">
                    <div class="weather-hero-icon"><i class="fa-solid ${currentIcon}"></i></div>
                    <div class="weather-hero-temp">
                        <span class="temp-value">${current.temp_C}</span>
                        <span class="temp-unit">°C</span>
                    </div>
                </div>
                <div class="weather-hero-right">
                    <div class="weather-condition">${current.weatherDesc[0].value}</div>
                    <div class="weather-feels">Feels like ${current.FeelsLikeC}°C</div>
                    <div class="weather-high-low">
                        <span class="high"><i class="fa-solid fa-arrow-up"></i> ${today.maxtempC}°</span>
                        <span class="low"><i class="fa-solid fa-arrow-down"></i> ${today.mintempC}°</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Weather Details Grid -->
        <div class="weather-details-grid">
            <div class="weather-detail-card">
                <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
                <div class="detail-info">
                    <span class="detail-label">Humidity</span>
                    <span class="detail-value">${current.humidity}%</span>
                </div>
            </div>
            <div class="weather-detail-card">
                <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
                <div class="detail-info">
                    <span class="detail-label">Wind</span>
                    <span class="detail-value">${current.windspeedKmph} km/h</span>
                </div>
            </div>
            <div class="weather-detail-card">
                <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
                <div class="detail-info">
                    <span class="detail-label">UV Index</span>
                    <span class="detail-value">${current.uvIndex}</span>
                </div>
            </div>
            <div class="weather-detail-card">
                <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
                <div class="detail-info">
                    <span class="detail-label">Precipitation</span>
                    <span class="detail-value">${today.hourly[0].chanceofrain}%</span>
                </div>
            </div>
        </div>

        <!-- Hourly Forecast -->
        <div class="weather-section">
            <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
            <div class="hourly-scroll">
                ${today.hourly
                  .slice(0, 24)
                  .map(
                    (hour) => `
                    <div class="hourly-item ${hour.time === "0" ? "now" : ""}">
                        <span class="hourly-time">${hour.time === "0" ? "Now" : `${Math.floor(parseInt(hour.time) / 100)}:00`}</span>
                        <div class="hourly-icon"><i class="fa-solid ${getWeatherIcon(hour.weatherDesc[0].value)}"></i></div>
                        <span class="hourly-temp">${hour.tempC}°</span>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        </div>

        <!-- 7-Day Forecast -->
        <div class="weather-section">
            <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
            <div class="forecast-list">
                ${data.weather
                  .slice(0, 7)
                  .map((day, index) => {
                    const date = new Date();
                    date.setDate(date.getDate() + index);
                    const dayName =
                      index === 0
                        ? "Today"
                        : date.toLocaleDateString("en-US", {
                            weekday: "short",
                          });
                    const dateStr = date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                    const icon = getWeatherIcon(
                      day.hourly[4].weatherDesc[0].value,
                    ); // midday weather
                    const precip = day.hourly[4].chanceofrain;

                    return `
                        <div class="forecast-day ${index === 0 ? "today" : ""}">
                            <div class="forecast-day-name">
                                <span class="day-label">${dayName}</span>
                                <span class="day-date">${dateStr}</span>
                            </div>
                            <div class="forecast-icon"><i class="fa-solid ${icon}"></i></div>
                            <div class="forecast-temps">
                                <span class="temp-max">${day.maxtempC}°</span>
                                <span class="temp-min">${day.mintempC}°</span>
                            </div>
                            <div class="forecast-precip">
                                ${precip > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precip}%</span>` : ""}
                            </div>
                        </div>
                    `;
                  })
                  .join("")}
            </div>
        </div>
    `;
}

clearWeatherView();
