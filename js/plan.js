const SAVED_HOLIDAYS_KEY = "savedHolidays";
const SAVED_EVENTS_KEY = "savedEvents";
const SAVED_LONGWEEKENDS_KEY = "savedLongWeekends";

export function getSavedHolidays() {
  try {
    const saved = localStorage.getItem(SAVED_HOLIDAYS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Error loading saved holidays:", error);
    return [];
  }
}

export function saveHoliday(holiday) {
  const saved = getSavedHolidays();
  const holidayKey = `${holiday.countryCode}-${holiday.date}-${holiday.localName}`;

  console.log("Attempting to save holiday:", holidayKey, holiday);

  if (
    !saved.find(
      (h) => `${h.countryCode}-${h.date}-${h.localName}` === holidayKey,
    )
  ) {
    saved.push({
      ...holiday,
      savedAt: new Date().toISOString(),
      id: holidayKey,
    });
    localStorage.setItem(SAVED_HOLIDAYS_KEY, JSON.stringify(saved));
    updatePlanCounts();

    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) {
      toastContainer.innerHTML = `<i class="fa-solid fa-circle-check"></i> Saved to My Plans`;
      toastContainer.style.backgroundColor = "#0AA775";
      toastContainer.classList.remove("hidden");
      setTimeout(() => {
        toastContainer.classList.add("hidden");
      }, 3000);
    }

    console.log("Holiday saved successfully. Total saved:", saved.length);
    return true;
  }
  const toastContainer = document.getElementById("toast-container");
  if (toastContainer) {
    toastContainer.innerHTML = `<i class="fa-solid fa-info-circle"></i> Already saved!`;
    toastContainer.style.backgroundColor = "#062C54";
    toastContainer.classList.remove("hidden");
    setTimeout(() => {
      toastContainer.classList.add("hidden");
    }, 3000);
  }

  console.log("Holiday already saved");
  return false;
}

export function unsaveHoliday(holidayKey) {
  const saved = getSavedHolidays();
  const filtered = saved.filter((h) => h.id !== holidayKey);
  localStorage.setItem(SAVED_HOLIDAYS_KEY, JSON.stringify(filtered));
  updatePlanCounts();
}

export function isHolidaySaved(holidayKey) {
  const saved = getSavedHolidays();
  return saved.some((h) => h.id === holidayKey);
}

export function getSavedEvents() {
  try {
    const saved = localStorage.getItem(SAVED_EVENTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Error loading saved events:", error);
    return [];
  }
}

export function saveEvent(event) {
  const saved = getSavedEvents();
  const eventKey = `${event.countryCode}-${event.date}-${event.title}`;

  console.log("Attempting to save event:", eventKey, event);

  if (
    !saved.find((e) => `${e.countryCode}-${e.date}-${e.title}` === eventKey)
  ) {
    saved.push({
      ...event,
      savedAt: new Date().toISOString(),
      id: eventKey,
    });
    localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(saved));
    updatePlanCounts();

    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) {
      toastContainer.innerHTML = `<i class="fa-solid fa-circle-check"></i> Saved to My Plans!`;
      toastContainer.style.backgroundColor = "#0AA775";

      toastContainer.classList.remove("hidden");
      setTimeout(() => {
        toastContainer.classList.add("hidden");
      }, 3000);
    }

    console.log("Event saved successfully. Total saved:", saved.length);
    return true;
  }
  const toastContainer = document.getElementById("toast-container");
  if (toastContainer) {
    toastContainer.innerHTML = `<i class="fa-solid fa-circle-info"></i> Already saved!`;
    toastContainer.style.backgroundColor = "#062C54";
    toastContainer.classList.remove("hidden");
    setTimeout(() => {
      toastContainer.classList.add("hidden");
    }, 3000);
  }

  console.log("Event already saved");
  return false;
}

export function unsaveEvent(eventKey) {
  const saved = getSavedEvents();
  const filtered = saved.filter((e) => e.id !== eventKey);
  localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(filtered));
  updatePlanCounts();
}

export function isEventSaved(eventKey) {
  const saved = getSavedEvents();
  return saved.some((e) => e.id === eventKey);
}

export function getSavedLongWeekends() {
  try {
    const saved = localStorage.getItem(SAVED_LONGWEEKENDS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Error loading saved long weekends:", error);
    return [];
  }
}

export function saveLongWeekend(longWeekend) {
  const saved = getSavedLongWeekends();
  const lwKey = `${longWeekend.countryCode}-${longWeekend.startDate}-${longWeekend.endDate}`;

  console.log("Attempting to save long weekend:", lwKey, longWeekend);

  if (
    !saved.find(
      (lw) => `${lw.countryCode}-${lw.startDate}-${lw.endDate}` === lwKey,
    )
  ) {
    saved.push({
      ...longWeekend,
      savedAt: new Date().toISOString(),
      id: lwKey,
    });
    localStorage.setItem(SAVED_LONGWEEKENDS_KEY, JSON.stringify(saved));
    updatePlanCounts();

    const toastContainer = document.getElementById("toast-container");
    if (toastContainer) {
      toastContainer.innerHTML = `<i class="fa-solid fa-circle-check"></i> Saved to My Plans`;
      toastContainer.style.backgroundColor = "#0AA775";

      toastContainer.classList.remove("hidden");
      setTimeout(() => {
        toastContainer.classList.add("hidden");
      }, 3000);
    }

    console.log("Long weekend saved successfully. Total saved:", saved.length);
    return true;
  }
  const toastContainer = document.getElementById("toast-container");
  if (toastContainer) {
    toastContainer.innerHTML = `<i class="fa-solid fa-circle-info"></i> Already saved!`;
    toastContainer.style.backgroundColor = "#062C54";

    toastContainer.classList.remove("hidden");
    setTimeout(() => {
      toastContainer.classList.add("hidden");
    }, 3000);
  }

  console.log("Long weekend already saved");
  return false;
}

export function unsaveLongWeekend(lwKey) {
  const saved = getSavedLongWeekends();
  const filtered = saved.filter((lw) => lw.id !== lwKey);
  localStorage.setItem(SAVED_LONGWEEKENDS_KEY, JSON.stringify(filtered));
  updatePlanCounts();
}

export function isLongWeekendSaved(lwKey) {
  const saved = getSavedLongWeekends();
  return saved.some((lw) => lw.id === lwKey);
}

export function updatePlanCounts() {
  const holidays = getSavedHolidays();
  const events = getSavedEvents();
  const longWeekends = getSavedLongWeekends();
  const totalCount = holidays.length + events.length + longWeekends.length;

  const plansCount = document.getElementById("plans-count");

  if (plansCount) {
    plansCount.textContent = totalCount;
    plansCount.classList.toggle("hidden", totalCount === 0);
  }

  const statSaved = document.getElementById("stat-saved");
  if (statSaved) {
    statSaved.textContent = totalCount;
  }

  const filterAllCount = document.getElementById("filter-all-count");
  const filterHolidayCount = document.getElementById("filter-holiday-count");
  const filterEventCount = document.getElementById("filter-event-count");
  const filterLwCount = document.getElementById("filter-lw-count");

  if (filterAllCount) filterAllCount.textContent = totalCount;
  if (filterHolidayCount) filterHolidayCount.textContent = holidays.length;
  if (filterEventCount) filterEventCount.textContent = events.length;
  if (filterLwCount) filterLwCount.textContent = longWeekends.length;
}

export function renderPlans(filter = "all") {
  const plansContent = document.getElementById("plans-content");
  if (!plansContent) return;

  const holidays = getSavedHolidays();
  const events = getSavedEvents();
  const longWeekends = getSavedLongWeekends();

  let allItems = [];
  if (filter === "all" || filter === "holiday") {
    allItems = allItems.concat(
      holidays.map((item) => ({ ...item, type: "holiday" })),
    );
  }
  if (filter === "all" || filter === "event") {
    allItems = allItems.concat(
      events.map((item) => ({ ...item, type: "event" })),
    );
  }
  if (filter === "all" || filter === "longweekend") {
    allItems = allItems.concat(
      longWeekends.map((item) => ({ ...item, type: "longweekend" })),
    );
  }

  allItems.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

  if (allItems.length === 0) {
    plansContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>No Saved Plans Yet</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
        <button class="btn-primary" id="start-exploring-btn">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>
    `;

    const startBtn = document.getElementById("start-exploring-btn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        const dashboardLink = Array.from(
          document.querySelectorAll("a, .nav-link"),
        ).find((el) => el.textContent.includes("Dashboard"));
        if (dashboardLink) dashboardLink.click();
      });
    }
    return;
  }

  plansContent.innerHTML = "";

  allItems.forEach((item) => {
    const itemKey = item.id;
    let cardHtml = "";

    if (item.type === "holiday") {
      const date = new Date(item.date);
      cardHtml = `
        <div class="plan-card holiday-plan" data-type="holiday" data-id="${itemKey}">
          <div class="plan-card-header">
            <div class="plan-holiday-badge">
              HOLIDAY
            </div>
          </div>
          <div class="plan-card-content" style="padding-top: 20px;">
            <h3>${item.localName}</h3>
            <div class="plan-details">
              <div class="plan-detail">
                <i class="fa-regular fa-calendar"></i>
                ${date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </div>
              <div class="plan-detail">
                <i class="fa-solid fa-circle-info"></i>
                ${item.name}
              </div>
            </div>
          </div>
          <button class="plan-remove-btn" data-id="${itemKey}" data-type="holiday">
            <i class="fa-solid fa-trash"></i> Remove
          </button>
        </div>
      `;
    } else if (item.type === "event") {
      const date = new Date(item.date);
      cardHtml = `
        <div class="plan-card event-plan" data-type="event" data-id="${itemKey}">
          <div class="plan-card-header">
            <div class="plan-event-badge">
              EVENT
            </div>
          </div>
          <div class="plan-card-content" style="padding-top: 20px;">
            <h3>${item.title}</h3>
            <div class="plan-details">
              <div class="plan-detail">
                <i class="fa-regular fa-calendar"></i>
                ${date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at ${item.time}
              </div>
              <div class="plan-detail">
                <i class="fa-solid fa-location-dot"></i>
                ${item.location}
              </div>
            </div>
          </div>
          <button class="plan-remove-btn" data-id="${itemKey}" data-type="event">
            <i class="fa-solid fa-trash"></i> Remove
          </button>
        </div>
      `;
    } else if (item.type === "longweekend") {
      const startDate = new Date(item.startDate);
      const endDate = new Date(item.endDate);
      cardHtml = `
        <div class="plan-card longweekend-plan" data-type="longweekend" data-id="${itemKey}">
          <div class="plan-card-header">
            <div class="plan-longweekend-badge">
              LONG WEEKEND
            </div>
          </div>
          <div class="plan-card-content" style="padding-top: 20px;">
            <h3>Long Weekend #${item.index || 1}</h3>
            <div class="plan-details">
              <div class="plan-detail">
                <i class="fa-regular fa-calendar"></i>
                ${startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </div>
              <div class="plan-detail">
                <i class="fa-solid fa-circle-info"></i>
                ${item.totalDays} days
              </div>
            </div>
          </div>
          <button class="plan-remove-btn" data-id="${itemKey}" data-type="longweekend">
            <i class="fa-solid fa-trash"></i> Remove
          </button>
        </div>
      `;
    }

    plansContent.innerHTML += cardHtml;
  });

  document.querySelectorAll(".plan-remove-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const itemKey = btn.dataset.id;
      const itemType = btn.dataset.type;

      Swal.fire({
        title: "Remove Plan?",
        text: "Are you sure you want to remove this plan?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#64748b",
        confirmButtonText: "Yes, remove it!",
      }).then((result) => {
        if (result.isConfirmed) {
          if (itemType === "holiday") {
            unsaveHoliday(itemKey);
          } else if (itemType === "event") {
            unsaveEvent(itemKey);
          } else if (itemType === "longweekend") {
            unsaveLongWeekend(itemKey);
          }

          renderPlans(filter);

          Swal.fire({
            title: "Removed!",
            text: "The plan has been removed.",
            icon: "success",
            showConfirmButton: false,
            timer: 1500,
          });
        }
      });
    });
  });
}

export function clearAllPlans() {
  localStorage.removeItem(SAVED_HOLIDAYS_KEY);
  localStorage.removeItem(SAVED_EVENTS_KEY);
  localStorage.removeItem(SAVED_LONGWEEKENDS_KEY);
  updatePlanCounts();
  renderPlans();
}

export function initPlans() {
  updatePlanCounts();

  const clearBtn = document.getElementById("clear-all-plans-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const holidays = getSavedHolidays();
      const events = getSavedEvents();
      const longWeekends = getSavedLongWeekends();
      const totalPlans = holidays.length + events.length + longWeekends.length;

      if (totalPlans === 0) {
        Swal.fire({
          title: "No Plans",
          text: "There are no saved plans to clear.",
          icon: "info",
          confirmButtonColor: "#3b82f6",
        });
      } else {
        Swal.fire({
          title: "Clear All Plans?",
          text: "This will permanently delete all your saved plans. This action cannot be undone!",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#ef4444",
          cancelButtonColor: "#64748b",
          confirmButtonText: "Yes, clear all!",
        }).then((result) => {
          if (result.isConfirmed) {
            clearAllPlans();
            Swal.fire({
              title: "Cleared!",
              text: "All your plans have been removed.",
              icon: "success",
              showConfirmButton: false,
              timer: 1500,
            });
          }
        });
      }
    });
  }

  document.querySelectorAll(".plan-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".plan-filter")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      renderPlans(filter);
    });
  });
}
