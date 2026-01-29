import { initDashboard, selectedCountry } from "./dashboard.js";
import { clearHolidaysView, updateHolidaysView } from "./holiday.js";
import { clearEventsView, updateEventsView } from "./event.js";
import { clearWeatherView, updateWeatherView } from "./weather.js";
import { clearLongWeekendsView, updateLongWeekendsView } from "./weekend.js";
import { clearSunTimesView, updateSunTimesView } from "./sun.js";
import { initPlans, renderPlans } from "./plan.js";
import "./currency.js";

////////////////////// sidebar and header ///////////////////////////////

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const pageTitle = document.getElementById("page-title"); // عنصر العنوان
const pageSubtitle = document.getElementById("page-subtitle"); // عنصر الوصف

clearHolidaysView();

function startHeaderClock() {
  const timeElement = document.getElementById("current-datetime");
  const updateTime = () => {
    const now = new Date();
    timeElement.textContent = now.toLocaleTimeString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };
  updateTime();
  setInterval(updateTime, 1000);
}

function initNavigation() {
  views.forEach((view, index) => {
    view.style.display = index === 0 ? "block" : "none";
  });

  navItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.dataset.view;
      const viewName = this.querySelector("span")?.textContent || "Dashboard";

      navItems.forEach((link) => link.classList.remove("active"));
      this.classList.add("active");

      if (window.innerWidth <= 1025) {
        sidebar.classList.remove("active");
        sidebarOverlay.classList.remove("active");
      }

      pageTitle.textContent = viewName;
      updateSubtitle(viewName);

      if (
        selectedCountry.name &&
        (viewName === "Holidays" ||
          viewName === "Events" ||
          viewName === "Weather" ||
          viewName === "Long Weekends" ||
          viewName === "Sun Times")
      ) {
        const selectedCityName =
          document
            .getElementById("selected-city-name")
            ?.textContent?.replace("• ", "") || "";
        pageTitle.textContent += ` - ${selectedCountry.name}${selectedCityName ? `, ${selectedCityName}` : ""}`;
      }

      views.forEach((view) => (view.style.display = "none"));
      const targetView = document.getElementById(targetId);
      if (targetView) {
        targetView.style.display = "block";

        if (targetId === "holidays-view") {
          updateHolidaysSection();
        }
        if (targetId === "events-view") {
          updateEventsSection();
        }
        if (targetId === "weather-view") {
          updateWeatherSection();
        }
        if (targetId === "long-weekends-view") {
          updateLongWeekendsSection();
        }
        if (targetId === "sun-times-view") {
          updateSunTimesSection();
        }
        if (targetId === "my-plans-view") {
          renderPlans();
        }
      }
    });
  });
}

// دالة فرعية لتغيير الوصف (Subtitle) بناءً على السكشن
function updateSubtitle(viewName) {
  const subtitles = {
    Dashboard: "Welcome back! Ready to plan your next adventure?",
    Holidays: "Explore public holidays around the world",
    Events: "Find concerts, sports, and entertainment",
    Weather: "Check forecasts for any destination",
    "Long Weekends": "Find the perfect mini-trip opportunities",
    Currency: "Convert currencies with live exchange rates",
    "Sun Times": "Check sunrise and sunset times worldwide",
    "My Plans": "Your saved holidays and events",
  };
  pageSubtitle.textContent = subtitles[viewName];
}

startHeaderClock();
initNavigation();
const menuBtn = document.getElementById("mobile-menu-btn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");

function handleMenuButtonVisibility() {
  if (window.innerWidth >= 1024) {
    menuBtn.style.display = "none";
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  } else {
    menuBtn.style.display = "inline-flex";
  }
}

handleMenuButtonVisibility();
window.addEventListener("resize", handleMenuButtonVisibility);

// وظيفة لفتح وإغلاق السايدبار
function toggleSidebar() {
  sidebar.classList.toggle("active");
  sidebarOverlay.classList.toggle("active");
}

sidebarOverlay.addEventListener("click", () => {
  sidebar.classList.remove("active");
  sidebarOverlay.classList.remove("active");
});

// إضافة حدث للزر
menuBtn.addEventListener("click", toggleSidebar);

document.addEventListener("click", (e) => {
  if (
    !sidebar.contains(e.target) &&
    !menuBtn.contains(e.target) &&
    sidebar.classList.contains("active")
  ) {
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  }
});

////////////////////////////////////////////////

function updateHolidaysSection() {
  const selectedCountryName = document.getElementById(
    "selected-country-name",
  )?.textContent;
  const selectedCityName = document
    .getElementById("selected-city-name")
    ?.textContent?.replace("• ", "");
  const year = document.getElementById("global-year")?.value || 2026;

  if (selectedCountryName && selectedCountryName !== "Select Country") {
    const countrySelect = document.getElementById("global-country");
    const selectedCountryCode = countrySelect.value;

    if (selectedCountryCode) {
      const flagSrc =
        document.querySelector("#selected-country-flag")?.src || "";

      // استدعاء تحديث الأجازات
      updateHolidaysView(
        selectedCountryCode,
        selectedCountryName,
        flagSrc,
        selectedCityName || "Main City",
        year,
        true,
      );
    } else {
      clearHolidaysView();
    }
  } else {
    clearHolidaysView();
  }
}

function updateEventsSection() {
  const selectedCountryName = document.getElementById(
    "selected-country-name",
  )?.textContent;
  const selectedCityName = document
    .getElementById("selected-city-name")
    ?.textContent?.replace("• ", "");

  if (selectedCountryName && selectedCountryName !== "Select Country") {
    const countrySelect = document.getElementById("global-country");
    const selectedCountryCode = countrySelect.value;

    if (selectedCountryCode) {
      const flagSrc =
        document.querySelector("#selected-country-flag")?.src || "";

      updateEventsView(
        selectedCountryCode,
        selectedCountryName,
        flagSrc,
        selectedCityName || "Main City",
        true,
      );
    } else {
      clearEventsView();
    }
  } else {
    clearEventsView();
  }
}

function updateWeatherSection() {
  const selectedCountryName = document.getElementById(
    "selected-country-name",
  )?.textContent;
  const selectedCityName = document
    .getElementById("selected-city-name")
    ?.textContent?.replace("• ", "");

  if (selectedCountryName && selectedCountryName !== "Select Country") {
    const countrySelect = document.getElementById("global-country");
    const selectedCountryCode = countrySelect.value;

    if (selectedCountryCode) {
      const flagSrc =
        document.querySelector("#selected-country-flag")?.src || "";

      updateWeatherView(
        selectedCountryCode,
        selectedCountryName,
        flagSrc,
        selectedCityName,
        true,
      );
    } else {
      clearWeatherView();
    }
  } else {
    clearWeatherView();
  }
}

function updateLongWeekendsSection() {
  const selectedCountryName = document.getElementById(
    "selected-country-name",
  )?.textContent;
  const selectedCityName = document
    .getElementById("selected-city-name")
    ?.textContent?.replace("• ", "");
  const year = document.getElementById("global-year").value;

  if (selectedCountryName && selectedCountryName !== "Select Country") {
    const countrySelect = document.getElementById("global-country");
    const selectedCountryCode = countrySelect.value;

    if (selectedCountryCode) {
      const flagSrc =
        document.querySelector("#selected-country-flag")?.src || "";

      updateLongWeekendsView(
        selectedCountryCode,
        selectedCountryName,
        flagSrc,
        selectedCityName,
        year,
        true,
      );
    } else {
      clearLongWeekendsView();
    }
  } else {
    clearLongWeekendsView();
  }
}

function updateSunTimesSection() {
  const selectedCountryName = document.getElementById(
    "selected-country-name",
  )?.textContent;
  const selectedCityName = document
    .getElementById("selected-city-name")
    ?.textContent?.replace("• ", "");

  if (selectedCountryName && selectedCountryName !== "Select Country") {
    const countrySelect = document.getElementById("global-country");
    const selectedCountryCode = countrySelect.value;

    if (selectedCountryCode) {
      const flagSrc =
        document.querySelector("#selected-country-flag")?.src || "";

      updateSunTimesView(
        selectedCountryCode,
        selectedCountryName,
        flagSrc,
        selectedCityName,
        true,
      );
    } else {
      clearSunTimesView();
    }
  } else {
    clearSunTimesView();
  }
}

initDashboard();
initPlans();
