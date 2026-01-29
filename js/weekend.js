import { saveLongWeekend, isLongWeekendSaved } from "./plan.js";

const lwContent = document.getElementById("lw-content");
let lwHeaderSelection = document.querySelector(
  "#long-weekends-view .view-header-selection",
);

export function clearLongWeekendsView() {
  if (!lwHeaderSelection)
    lwHeaderSelection = document.querySelector(
      "#long-weekends-view .view-header-selection",
    );

  if (lwHeaderSelection) {
    lwHeaderSelection.innerHTML = "";
  }

  if (lwContent) {
    lwContent.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
            
            <div class="empty-icon"><i class="fa-solid fa-umbrella-beach"></i></div>
            <h2 style="color: #1E293B; margin-bottom: 10px; font-weight: 700;">No Country Selected</h2>
            <p style="color: #64748B; margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                Select a country from the dashboard to discover long weekend opportunities
            </p>
            <button onclick="navigateToDashboard()" class="btn-primary">
                <i class="fa-solid fa-globe"></i> Go to Dashboard
            </button>
        </div>
    `;
  }
}

export async function updateLongWeekendsView(
  countryCode,
  countryName,
  flagUrl,
  cityName,
  year = 2026,
  showLoading = true,
) {
  if (!lwHeaderSelection)
    lwHeaderSelection = document.querySelector(
      "#long-weekends-view .view-header-selection",
    );
  if (!lwContent || !lwHeaderSelection) return;

  const loadingOverlay = document.getElementById("loading-overlay");
  if (showLoading && loadingOverlay) {
    const loadingText = loadingOverlay.querySelector(".loading-content p");
    if (loadingText) loadingText.textContent = "Loading Long Weekends...";
    loadingOverlay.classList.remove("hidden");
  }

  lwHeaderSelection.innerHTML = `
        <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
            <span>${countryName}</span>
            <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
            <span class="selection-city">${cityName}</span>
        </div>
    `;

  lwContent.innerHTML = "";

  try {
    const countryResponse = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );
    const countryData = await countryResponse.json();
    const country = countryData[0];
    const startOfWeek = country.startOfWeek;

    const holidaysResponse = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
    );
    const holidays = await holidaysResponse.json();

    const longWeekends = calculateLongWeekends(holidays, startOfWeek, year);

    updateLongWeekendsUI(
      longWeekends,
      year,
      startOfWeek,
      countryCode,
      countryName,
      flagUrl,
      cityName,
    );

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  } catch (error) {
    console.error("Long weekends fetch error:", error);
    lwContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; color: #64748B; padding: 40px;">No long weekends found for this location.</div>';

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  }
}

function calculateLongWeekends(holidays, startOfWeek, year) {
  const longWeekends = [];
  const weekendDays = getWeekendDays(startOfWeek);

  holidays.sort((a, b) => new Date(a.date) - new Date(b.date));

  holidays.forEach((holiday) => {
    const holidayDate = new Date(holiday.date);
    const dayOfWeek = holidayDate.getDay();

    const lwInfo = analyzeLongWeekend(
      holidayDate,
      dayOfWeek,
      weekendDays,
      holidays,
      year,
    );

    if (lwInfo) {
      longWeekends.push({
        holiday: holiday,
        ...lwInfo,
      });
    }
  });

  longWeekends.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  return longWeekends;
}

function getWeekendDays(startOfWeek) {
  if (startOfWeek === "sunday") {
    return [0, 6];
  } else {
    return [5, 6];
  }
}

function analyzeLongWeekend(
  holidayDate,
  dayOfWeek,
  weekendDays,
  allHolidays,
  year,
) {
  const isWeekend = weekendDays.includes(dayOfWeek);
  let startDate,
    endDate,
    totalDays,
    needsBridgeDay = false;
  let infoText = "";
  let infoClass = "success";

  if (isWeekend) {
    const prevDay = new Date(holidayDate);
    prevDay.setDate(prevDay.getDate() - 1);
    const nextDay = new Date(holidayDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const hasPrevHoliday = allHolidays.some(
      (h) => h.date === prevDay.toISOString().split("T")[0],
    );
    const hasNextHoliday = allHolidays.some(
      (h) => h.date === nextDay.toISOString().split("T")[0],
    );

    if (hasPrevHoliday && hasNextHoliday) {
      startDate = prevDay;
      endDate = nextDay;
      totalDays = 3;
      infoText = "Perfect 3-day weekend!";
    } else if (hasPrevHoliday) {
      startDate = prevDay;
      endDate = holidayDate;
      totalDays = 2;
      infoText = "2-day weekend";
    } else if (hasNextHoliday) {
      startDate = holidayDate;
      endDate = nextDay;
      totalDays = 2;
      infoText = "2-day weekend";
    } else {
      startDate = holidayDate;
      endDate = holidayDate;
      totalDays = 1;
      infoText = "Single weekend day off";
    }
  } else {
    const prevDay = new Date(holidayDate);
    prevDay.setDate(prevDay.getDate() - 1);
    const nextDay = new Date(holidayDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const prevDayOfWeek = prevDay.getDay();
    const nextDayOfWeek = nextDay.getDay();

    const prevIsWeekend = weekendDays.includes(prevDayOfWeek);
    const nextIsWeekend = weekendDays.includes(nextDayOfWeek);

    if (prevIsWeekend && nextIsWeekend) {
      startDate = prevDay;
      endDate = nextDay;
      totalDays = 4;
      infoText = "4-day super weekend!";
    } else if (prevIsWeekend) {
      startDate = prevDay;
      endDate = holidayDate;
      totalDays = 3;
      infoText = "3-day weekend!";
    } else if (nextIsWeekend) {
      startDate = holidayDate;
      endDate = nextDay;
      totalDays = 3;
      infoText = "3-day weekend!";
    } else {
      const dayBeforePrev = new Date(holidayDate);
      dayBeforePrev.setDate(dayBeforePrev.getDate() - 2);
      const dayAfterNext = new Date(holidayDate);
      dayAfterNext.setDate(dayAfterNext.getDate() + 2);

      const dayBeforePrevIsWeekend = weekendDays.includes(
        dayBeforePrev.getDay(),
      );
      const dayAfterNextIsWeekend = weekendDays.includes(dayAfterNext.getDay());

      if (dayBeforePrevIsWeekend) {
        startDate = dayBeforePrev;
        endDate = nextDay;
        totalDays = 4;
        needsBridgeDay = true;
        infoText = "Requires taking a bridge day off";
        infoClass = "warning";
      } else if (dayAfterNextIsWeekend) {
        startDate = prevDay;
        endDate = dayAfterNext;
        totalDays = 4;
        needsBridgeDay = true;
        infoText = "Requires taking a bridge day off";
        infoClass = "warning";
      } else {
        startDate = holidayDate;
        endDate = holidayDate;
        totalDays = 1;
        infoText = "Regular weekday holiday";
      }
    }
  }

  if (totalDays >= 3 || (totalDays >= 2 && !needsBridgeDay)) {
    return {
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      totalDays,
      needsBridgeDay,
      infoText,
      infoClass,
    };
  }

  return null;
}

function updateLongWeekendsUI(
  longWeekends,
  year,
  startOfWeek = "sunday",
  countryCode,
  countryName,
  flagUrl,
  cityName,
) {
  if (!longWeekends || longWeekends.length === 0) {
    lwContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #64748B;">No long weekends found for this year.</div>';
    return;
  }

  const weekendDays = getWeekendDays(startOfWeek);
  lwContent.innerHTML = "";

  longWeekends.forEach((lw, index) => {
    const start = new Date(lw.startDate);
    const end = new Date(lw.endDate);
    const holiday = lw.holiday;

    const days = [];
    const current = new Date(start);
    while (current <= end) {
      const dayName = current.toLocaleDateString("en-US", { weekday: "short" });
      const dayNum = current.getDate();
      const isWeekend = weekendDays.includes(current.getDay());
      const isHoliday = current.toISOString().split("T")[0] === holiday.date;

      days.push({
        name: dayName,
        num: dayNum,
        isWeekend: isWeekend,
        isHoliday: isHoliday,
      });

      current.setDate(current.getDate() + 1);
    }

    const daysHtml = days
      .map(
        (day) =>
          `<div class="lw-day ${day.isWeekend ? "weekend" : ""} ${day.isHoliday ? "holiday" : ""}">
                <span class="name">${day.name}</span>
                <span class="num">${day.num}</span>
            </div>`,
      )
      .join("");

    const lwKey = `${countryCode}-${lw.startDate}-${lw.endDate}`;
    const isSaved = isLongWeekendSaved(lwKey);

    lwContent.innerHTML += `
            <div class="lw-card">
                <div class="lw-card-header">
                    <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${lw.totalDays} Days</span>
                    <button class="holiday-action-btn" data-lw-key="${lwKey}" data-country-code="${countryCode}" data-country-name="${countryName}" data-flag-url="${flagUrl}" data-city-name="${cityName}" data-start-date="${lw.startDate}" data-end-date="${lw.endDate}" data-total-days="${lw.totalDays}" data-info-text="${lw.infoText}" data-info-class="${lw.infoClass}" data-index="${index + 1}"><i class="${isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart"}"></i></button>
                </div>
                <h3>Long Weekend #${index + 1}</h3>
                <div class="lw-dates"><i class="fa-regular fa-calendar"></i> ${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${year}</div>
                <div class="lw-info-box ${lw.infoClass}"><i class="fa-solid fa-${lw.infoClass === "success" ? "check-circle" : "info-circle"}"></i> ${lw.infoText}</div>
                <div class="lw-days-visual">
                    ${daysHtml}
                </div>
            </div>
        `;
  });

  document.querySelectorAll(".holiday-action-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const lwKey = btn.dataset.lwKey;
      const icon = btn.querySelector("i");

      const lwData = {
        countryCode: btn.dataset.countryCode,
        countryName: btn.dataset.countryName,
        flagUrl: btn.dataset.flagUrl,
        cityName: btn.dataset.cityName,
        startDate: btn.dataset.startDate,
        endDate: btn.dataset.endDate,
        totalDays: parseInt(btn.dataset.totalDays),
        infoText: btn.dataset.infoText,
        infoClass: btn.dataset.infoClass,
        index: parseInt(btn.dataset.index),
      };

      console.log("Long weekend favorite button clicked:", lwKey, lwData);

      saveLongWeekend(lwData);
      icon.className = "fa-solid fa-heart";
    });
  });
}

window.navigateToDashboard =
  window.navigateToDashboard ||
  function () {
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

clearLongWeekendsView();
