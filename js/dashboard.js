const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const searchBtn = document.getElementById("global-search-btn");
const clearBtn = document.getElementById("clear-selection-btn");
const infoSection = document.getElementById("dashboard-country-info-section");
const selectedDest = document.getElementById("selected-destination");

let timerInterval;
let originalInfoHTML = "";

export let selectedCountry = { code: "", name: "", flag: "" };

import { updateHolidaysView, clearHolidaysView } from "./holiday.js";
import { updateEventsView, clearEventsView } from "./event.js";
import { updateWeatherView, clearWeatherView } from "./weather.js";
import { updateLongWeekendsView, clearLongWeekendsView } from "./weekend.js";
import { updateSunTimesView, clearSunTimesView } from "./sun.js";

export async function initDashboard() {
  if (infoSection && !originalInfoHTML) {
    originalInfoHTML = infoSection.innerHTML;
  }

  clearUI();
  await fetchCountries();

  searchBtn.addEventListener("click", updateDashboardUI);
  if (clearBtn) clearBtn.addEventListener("click", () => clearUI(true));

  countrySelect.addEventListener("change", async (e) => {
    const code = e.target.value;
    if (code) {
      const countryData = await setCapitalAsCity(code);
      if (countryData) {
        document.getElementById("selected-country-name").textContent =
          countryData.name;
        document.getElementById("selected-country-flag").src = countryData.flag;
        document.getElementById("selected-city-name").textContent =
          citySelect.value ? ` • ${citySelect.value}` : "";

        selectedCountry = {
          code: countryData.code,
          name: countryData.name,
          flag: countryData.flag,
        };

        const year = document.getElementById("global-year").value;
        const currentCity = citySelect.value || "Main City";
        updateLongWeekendsView(
          countryData.code,
          countryData.name,
          countryData.flag,
          currentCity,
          year,
          false,
        );

        if (selectedDest) selectedDest.style.display = "flex";
      }
    } else {
      // Clear selection
      selectedCountry = { code: "", name: "", flag: "" };
      document.getElementById("selected-country-name").textContent = "";
      document.getElementById("selected-city-name").textContent = "";
      if (selectedDest) selectedDest.style.display = "none";
    }
  });
}

export async function updateDashboardUI() {
  const countryCode = countrySelect.value;
  const city = citySelect.value;
  const year = document.getElementById("global-year").value;

  function showToast(message, bgColor = "#10B981") {
    const toastContainer = document.getElementById("toast-container");
    if (!toastContainer) return;

    toastContainer.innerHTML = `${message}`;
    toastContainer.style.backgroundColor = bgColor;

    toastContainer.classList.remove("hidden");

    setTimeout(() => {
      toastContainer.classList.add("hidden");
    }, 4000);
  }

  if (!countryCode) {
    showToast(
      `<i class="fa-solid fa-circle-info"></i> Please select a country first`,
      "#EF4444",
    );
    return;
  }

  const countryName = selectedCountry.name || "";
  const cityName = city || "";
  showToast(
    `<i class="fa-solid fa-circle-check"></i> Exploring ${countryName}, ${cityName}!`,
    "#10B981",
  );

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );
    const data = await res.json();
    const country = data[0];

    infoSection.innerHTML = originalInfoHTML;
    infoSection.style.display = "block";
    if (selectedDest) selectedDest.style.display = "flex";

    document.getElementById("selected-country-name").textContent =
      country.name.common;
    document.getElementById("selected-city-name").textContent = city
      ? ` • ${city}`
      : "";
    document.getElementById("selected-country-flag").src = country.flags.png;

    const infoBox = document.querySelector(".dashboard-country-info");
    infoBox.querySelector("h3").textContent = country.name.common;
    infoBox.querySelector(".dashboard-country-flag").src = country.flags.png;
    infoBox.querySelector(".official-name").textContent = country.name.official;
    infoBox.querySelector(".region").innerHTML =
      `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion || country.region}`;

    const languages = Object.values(country.languages || {}).join(", ");

    const currencyContainer = document.querySelectorAll(
      ".dashboard-country-extra",
    )[0];
    if (currencyContainer && country.currencies) {
      const currKey = Object.keys(country.currencies)[0];
      const curr = country.currencies[currKey];
      currencyContainer.querySelector(".extra-tag").textContent =
        `${curr.name} (${currKey} ${curr.symbol || ""})`;
    }

    const langContainer = document.querySelectorAll(
      ".dashboard-country-extra",
    )[1];
    if (langContainer) {
      langContainer.querySelector(".extra-tags").innerHTML =
        `<span class="extra-tag">${languages || "N/A"}</span>`;
    }

    const bordersContainer = document.querySelectorAll(
      ".dashboard-country-extra",
    )[2];
    if (bordersContainer) {
      const borders = country.borders
        ? country.borders
            .map((b) => `<span class="extra-tag border-tag">${b}</span>`)
            .join("")
        : '<span class="extra-tag">No land borders</span>';
      bordersContainer.querySelector(".extra-tags").innerHTML = borders;
    }

    const mapBtn = document.querySelector(".btn-map-link");
    if (mapBtn) mapBtn.href = country.maps.googleMaps;

    const gridValues = infoBox.querySelectorAll(".value");
    if (gridValues.length >= 7) {
      gridValues[0].textContent = country.capital ? country.capital[0] : "N/A";
      gridValues[1].textContent = country.population.toLocaleString();
      gridValues[2].textContent = `${country.area.toLocaleString()} km²`;
      gridValues[3].textContent = country.continents[0];
      gridValues[4].textContent = `${country.idd.root}${country.idd.suffixes ? country.idd.suffixes[0] : ""}`;
      gridValues[5].textContent =
        country.car.side.charAt(0).toUpperCase() + country.car.side.slice(1);
      gridValues[6].textContent =
        country.startOfWeek.charAt(0).toUpperCase() +
        country.startOfWeek.slice(1);
    }

    if (country.timezones) startLiveClock(country.timezones[0]);

    const selectedCity =
      citySelect.value || (country.capital ? country.capital[0] : "Main City");

    updateHolidaysView(
      country.cca2,
      country.name.common,
      country.flags.png,
      selectedCity,
      year,
      false,
    );

    try {
      const holidayResponse = await fetch(
        `https://date.nager.at/api/v3/PublicHolidays/${year}/${country.cca2}`,
      );
      if (holidayResponse.ok) {
        const holidays = await holidayResponse.json();
        const statHolidays = document.getElementById("stat-holidays");
        if (statHolidays) {
          statHolidays.textContent = holidays.length;
        }
      }
    } catch (error) {
      console.error("Error fetching holiday count:", error);
    }

    updateEventsView(
      country.cca2,
      country.name.common,
      country.flags.png,
      selectedCity,
      false,
    );

    updateWeatherView(
      country.cca2,
      country.name.common,
      country.flags.png,
      selectedCity,
      false,
    );

    updateLongWeekendsView(
      country.cca2,
      country.name.common,
      country.flags.png,
      selectedCity,
      year,
      false,
    );

    updateSunTimesView(
      country.cca2,
      country.name.common,
      country.flags.png,
      selectedCity,
      false,
    );
  } catch (error) {
    console.error("Detailed Update Error:", error);
  }
}

export function clearUI(showToast = false) {
  if (timerInterval) clearInterval(timerInterval);
  if (selectedDest) selectedDest.style.display = "none";

  selectedCountry = { code: "", name: "", flag: "" };

  if (countrySelect) countrySelect.value = "";
  if (citySelect) citySelect.value = "";

  const selectedCountryName = document.getElementById("selected-country-name");
  const selectedCityName = document.getElementById("selected-city-name");
  if (selectedCountryName) selectedCountryName.textContent = "";
  if (selectedCityName) selectedCityName.textContent = "";

  if (infoSection) {
    infoSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fa-solid fa-flag"></i> Country Information</h2>
            </div>
            <div style="text-align:center; padding:50px;">
                <div style="width: 80px; height: 80px; background: #F1F5F9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 18px;">
                    <i class="fa-solid fa-globe" style="font-size: 2rem; color: #94A3B8;"></i>
                </div>
                <p class="section-subtitle">Select a country to view detailed information</p>
            </div>`;
  }

  clearEventsView();
  clearHolidaysView();
  clearWeatherView();
  clearLongWeekendsView();
  clearSunTimesView();

  if (showToast) {
    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) {
      toastContainer.innerHTML = `<i class="fa-solid fa-circle-info"></i> Selection cleared`;
      toastContainer.style.backgroundColor = "#062C54";
      toastContainer.classList.remove("hidden");
      setTimeout(() => {
        toastContainer.classList.add("hidden");
      }, 3000);
    }
  }
}

async function fetchCountries() {
  const res = await fetch(
    "https://restcountries.com/v3.1/all?fields=name,cca2",
  );
  const countries = await res.json();
  countries.sort((a, b) => a.name.common.localeCompare(b.name.common));

  const options = countries
    .map((c) => `<option value="${c.cca2}">${c.name.common}</option>`)
    .join("");
  countrySelect.innerHTML =
    '<option value="">Select Country</option>' + options;
}

async function setCapitalAsCity(code) {
  try {
    const countryRes = await fetch(
      `https://restcountries.com/v3.1/alpha/${code}?fields=name,capital,flags,cca2`,
    );
    if (!countryRes.ok) throw new Error("Failed to fetch country data");
    const countryData = await countryRes.json();
    const countryName = countryData.name.common;
    const cap = countryData.capital ? countryData.capital[0] : null;

    citySelect.innerHTML = '<option value="">Select City</option>';
    if (cap) {
      citySelect.innerHTML += `<option value="${cap}" selected>${cap}</option>`;
      citySelect.value = cap;
    }

    try {
      const citiesRes = await fetch(
        "https://countriesnow.space/api/v0.1/countries/cities",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ country: countryName }),
        },
      );
      if (citiesRes.ok) {
        const citiesData = await citiesRes.json();
        const cities = citiesData.data || [];
        if (cities.length > 0) {
          const cityOptions = cities
            .map((city) => {
              const selected = city === cap ? " selected" : "";
              return `<option value="${city}"${selected}>${city}</option>`;
            })
            .join("");

          citySelect.innerHTML =
            '<option value="">Select City</option>' + cityOptions;

          if (cap && cities.includes(cap)) {
            citySelect.value = cap;
          }
        }
      }
    } catch (citiesError) {
      console.warn(
        "Failed to fetch additional cities, using capital only:",
        citiesError,
      );
    }

    return {
      code: countryData.cca2,
      name: countryName,
      flag: countryData.flags.png,
    };
  } catch (error) {
    console.error("Error fetching country data:", error);
    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/alpha/${code}?fields=capital,name,flags,cca2`,
      );
      if (res.ok) {
        const data = await res.json();
        const cap = data.capital ? data.capital[0] : "N/A";
        citySelect.innerHTML = `<option value="${cap}" selected>${cap}</option>`;

        return {
          code: data.cca2,
          name: data.name.common,
          flag: data.flags.png,
        };
      } else {
        citySelect.innerHTML = '<option value="">Select City</option>';
      }
    } catch (fallbackError) {
      console.error("Fallback fetch failed:", fallbackError);
      citySelect.innerHTML = '<option value="">Select City</option>';
    }
    return null;
  }
}

function startLiveClock(zone) {
  if (timerInterval) clearInterval(timerInterval);
  const el = document.getElementById("country-local-time");
  const parts = zone.replace("UTC", "").split(":");
  const hOff = parseInt(parts[0]) || 0;
  const mOff = (parts[1] ? parseInt(parts[1]) : 0) * (hOff < 0 ? -1 : 1);

  timerInterval = setInterval(() => {
    const utc = new Date().getTime() + new Date().getTimezoneOffset() * 60000;
    const cTime = new Date(utc + 3600000 * hOff + 60000 * mOff);
    if (el) el.textContent = cTime.toLocaleTimeString();
  }, 1000);
}
