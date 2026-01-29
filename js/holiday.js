import { saveHoliday, isHolidaySaved } from "./plan.js";

const holidaysContent = document.getElementById("holidays-content");
let holidaysHeaderSelection = document.querySelector(
  "#holidays-view .view-header-selection",
);

export function clearHolidaysView() {
  if (!holidaysHeaderSelection)
    holidaysHeaderSelection = document.querySelector(
      "#holidays-view .view-header-selection",
    );

  if (holidaysHeaderSelection) {
    holidaysHeaderSelection.innerHTML = "";
  }

  if (holidaysContent) {
    holidaysContent.style.display = "grid";

    holidaysContent.innerHTML = `
            <div id="empty-state-container" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                
                <div class="empty-icon"><i class="fa-solid fa-calendar-xmark"></i></div>
                <h2 style="color: #1E293B; margin-bottom: 10px; font-weight: 700;">No Country Selected</h2>
                <p style="color: #64748B; margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                    Select a country from the dashboard to explore public holidays
                </p>
                <button onclick="navigateToDashboard()" class="btn-primary">
                    <i class="fa-solid fa-globe"></i> Go to Dashboard
                </button>
            </div>
        `;
  }
}

export async function updateHolidaysView(
  countryCode,
  countryName,
  flagUrl,
  cityName = "Main City",
  year = 2026,
  showLoading = true,
) {
  if (!holidaysHeaderSelection)
    holidaysHeaderSelection = document.querySelector(
      "#holidays-view .view-header-selection",
    );
  if (!holidaysContent || !holidaysHeaderSelection) return;

  const loadingOverlay = document.getElementById("loading-overlay");
  if (showLoading && loadingOverlay) {
    const loadingText = loadingOverlay.querySelector(".loading-content p");
    if (loadingText) loadingText.textContent = "Loading Holidays...";
    loadingOverlay.classList.remove("hidden");
  }

  holidaysHeaderSelection.innerHTML = `
        <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
            <span>${countryName}</span>
            <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
            <span class="selection-city">${cityName}</span>
        </div>
    `;

  holidaysContent.innerHTML = "";
  holidaysContent.style.display = "grid";

  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
    );
    if (!response.ok) throw new Error("Network response was not ok");
    const holidays = await response.json();

    holidaysContent.innerHTML = "";

    if (!holidays || holidays.length === 0) {
      holidaysContent.innerHTML =
        '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #64748B;">No public holidays found for this year.</div>';
      return;
    }

    holidays.forEach((holiday) => {
      const date = new Date(holiday.date);
      const holidayKey = `${countryCode}-${holiday.date}-${holiday.localName}`;
      const isSaved = isHolidaySaved(holidayKey);

      holidaysContent.innerHTML += `
                <div class="holiday-card">
                    <div class="holiday-card-header">
                        <div class="holiday-date-box">
                            <span class="day">${date.getDate()}</span>
                            <span class="month">${date.toLocaleString("en-US", { month: "short" }).toUpperCase()}</span>
                        </div>
                        <button class="holiday-action-btn" data-holiday-key="${holidayKey}" data-country-code="${countryCode}" data-country-name="${countryName}" data-flag-url="${flagUrl}" data-date="${holiday.date}" data-local-name="${holiday.localName}" data-name="${holiday.name}">
                            <i class="${isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart"}"></i>
                        </button>
                    </div>
                    <h3>${holiday.localName}</h3>
                    <p class="holiday-name">${holiday.name}</p>
                    <div class="holiday-card-footer">
                        <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${date.toLocaleString("en-US", { weekday: "long" })}</span>
                        <span class="holiday-type-badge">Public</span>
                    </div>
                </div>`;
    });

    document.querySelectorAll(".holiday-action-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const holidayKey = btn.dataset.holidayKey;
        const icon = btn.querySelector("i");

        const holidayData = {
          date: btn.dataset.date,
          localName: btn.dataset.localName,
          name: btn.dataset.name,
          countryCode: btn.dataset.countryCode,
          countryName: btn.dataset.countryName,
          flagUrl: btn.dataset.flagUrl,
        };

        console.log("Favorite button clicked:", holidayKey, holidayData);

        saveHoliday(holidayData);
        icon.className = "fa-solid fa-heart";
      });
    });

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  } catch (error) {
    console.error("Fetch error:", error);
    holidaysContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; color: #64748B; padding: 40px;">No holidays found for this location.</div>';

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  }
}
window.navigateToDashboard = function () {
  const dashboardLink = Array.from(
    document.querySelectorAll("a, .nav-link"),
  ).find((el) => el.textContent.includes("Dashboard"));

  if (dashboardLink) {
    dashboardLink.click();
  } else {
    const dashboardView = document.getElementById("dashboard-view");
    if (dashboardView) {
      document
        .querySelectorAll(".view")
        .forEach((v) => v.classList.remove("active"));
      dashboardView.classList.add("active");
    }
  }
};

clearHolidaysView();
