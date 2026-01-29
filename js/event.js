import { saveEvent, isEventSaved } from "./plan.js";

const eventsContent = document.getElementById("events-content");
let eventsHeaderSelection = document.querySelector(
  "#events-view .view-header-selection",
);

export function clearEventsView() {
  if (!eventsHeaderSelection)
    eventsHeaderSelection = document.querySelector(
      "#events-view .view-header-selection",
    );

  if (eventsHeaderSelection) {
    eventsHeaderSelection.innerHTML = "";
  }

  if (eventsContent) {
    eventsContent.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
            <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
            <h2 style="color: #1E293B; margin-bottom: 10px; font-weight: 700;">No City Selected</h2>
            <p style="color: #64748B; margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                Select a country and city from the dashboard to discover events
            </p>
            <button onclick="navigateToDashboard()" class="btn-primary">
                <i class="fa-solid fa-globe"></i> Go to Dashboard
            </button>
        </div>
    `;
  }
}

export async function updateEventsView(
  countryCode,
  countryName,
  flagUrl,
  cityName = "Main City",
  showLoading = true,
) {
  if (!eventsHeaderSelection)
    eventsHeaderSelection = document.querySelector(
      "#events-view .view-header-selection",
    );
  if (!eventsContent || !eventsHeaderSelection) return;

  const loadingOverlay = document.getElementById("loading-overlay");
  if (showLoading && loadingOverlay) {
    const loadingText = loadingOverlay.querySelector(".loading-content p");
    if (loadingText) loadingText.textContent = "Loading Events...";
    loadingOverlay.classList.remove("hidden");
  }

  eventsHeaderSelection.innerHTML = `
        <div class="current-selection-badge" style="display: flex; align-items: center; gap: 12px; background: #1e293b; padding: 8px 16px; border-radius: 50px; border: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <img src="${flagUrl}" alt="${countryName}" style="width: 24px; height: 18px; border-radius: 2px; object-fit: cover;">
            <span>${countryName}</span>
            <span style="opacity: 0.5; font-weight: 300; margin: 0 4px;">|</span>
            <span class="selection-city">${cityName}</span>
        </div>
    `;

  eventsContent.innerHTML = "";

  try {
    const cacheKey = `events-${countryCode}-${cityName}`;
    let events = sessionStorage.getItem(cacheKey);
    if (events) {
      events = JSON.parse(events);
    } else {
      events = await generateMockEvents(countryName, cityName);
      sessionStorage.setItem(cacheKey, JSON.stringify(events));
    }

    eventsContent.innerHTML = "";

    if (!events || events.length === 0) {
      eventsContent.innerHTML =
        '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #64748B;">No events found for this location.</div>';
      return;
    }

    events.forEach((event) => {
      const eventDate = new Date(event.date);
      const eventKey = `${countryCode}-${event.date}-${event.title}`;
      const isSaved = isEventSaved(eventKey);

      eventsContent.innerHTML += `
                <div class="event-card">
                    <div class="event-card-image">
                        <img src="${event.image}" alt="${event.title}" style="width: 100%; height: 160px; object-fit: cover; border-radius: 8px 8px 0 0;">
                        <span class="event-card-category">${event.category}</span>
                        <button class="event-card-save" data-event-key="${eventKey}" data-country-code="${countryCode}" data-country-name="${countryName}" data-flag-url="${flagUrl}" data-date="${event.date}" data-title="${event.title}" data-time="${event.time}" data-location="${event.location}" data-category="${event.category}" data-image="${event.image}" data-ticket-url="${event.ticketUrl}">
                            <i class="${isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart"}"></i>
                        </button>
                    </div>
                    <div class="event-card-body">
                        <h3>${event.title}</h3>
                        <div class="event-card-info">
                            <div><i class="fa-regular fa-calendar"></i> ${eventDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at ${event.time}</div>
                            <div><i class="fa-solid fa-location-dot"></i>${event.location}</div>
                        </div>
                        <div class="event-card-footer">
                            <button class="btn-event">
                                <i class="fa-regular fa-heart"></i> Save
                            </button>
                            <a href="${event.ticketUrl}" class="btn-buy-ticket" target="_blank">
                                <i class="fa-solid fa-ticket"></i> Buy Tickets
                            </a>
                        </div>
                    </div>
                </div>
            `;
    });

    setTimeout(() => {
      document.querySelectorAll(".event-card-save").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const eventKey = btn.dataset.eventKey;
          const icon = btn.querySelector("i");

          const eventData = {
            date: btn.dataset.date,
            title: btn.dataset.title,
            time: btn.dataset.time,
            location: btn.dataset.location,
            category: btn.dataset.category,
            image: btn.dataset.image,
            ticketUrl: btn.dataset.ticketUrl,
            countryCode: btn.dataset.countryCode,
            countryName: btn.dataset.countryName,
            flagUrl: btn.dataset.flagUrl,
          };

          console.log("Event favorite button clicked:", eventKey, eventData);

          saveEvent(eventData);
          icon.className = "fa-solid fa-heart";
        });
      });
    }, 0);

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  } catch (error) {
    console.error("Events fetch error:", error);
    eventsContent.innerHTML =
      '<div style="grid-column: 1/-1; text-align:center; color: #64748B; padding: 40px;">No events found for this location.</div>';

    if (loadingOverlay) loadingOverlay.classList.add("hidden");
  }
}

async function generateMockEvents(countryName, cityName) {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const availableEvents = countryEventTemplates[countryName] || defaultEvents;

  const events = [];
  const baseDate = new Date();
  const numEvents = Math.floor(Math.random() * 7) + 6;

  for (let i = 0; i < numEvents; i++) {
    const eventDate = new Date(baseDate);
    eventDate.setDate(
      baseDate.getDate() + i * 3 + Math.floor(Math.random() * 14),
    );

    const template =
      availableEvents[Math.floor(Math.random() * availableEvents.length)];

    const variations = [
      "",
      " Special Edition",
      " Night",
      " Festival",
      " Experience",
      " Live",
      " Grand",
    ];
    const timeVariations = [
      template.time,
      parseInt(template.time.split(":")[0]) +
        Math.floor(Math.random() * 4) -
        2 +
        ":00",
      parseInt(template.time.split(":")[0]) +
        Math.floor(Math.random() * 6) -
        3 +
        ":30",
    ];

    const variedTitle =
      template.title.replace(/ in .*$/, "") +
      variations[Math.floor(Math.random() * variations.length)];
    const variedTime =
      timeVariations[Math.floor(Math.random() * timeVariations.length)];

    events.push({
      ...template,
      title: `${variedTitle} in ${cityName}`,
      time: variedTime,
      date: eventDate.toISOString().split("T")[0],
      location: `${cityName}, ${countryName}`,
      ticketUrl: "#",
    });
  }

  events.sort((a, b) => new Date(a.date) - new Date(b.date));

  return events;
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

clearEventsView();
