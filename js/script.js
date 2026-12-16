const $ = (selector) => document.querySelector(selector);

const ANIMAL_EMOJIS = ["🦊", "🐼", "🦁", "🐯", "🐨", "🐸", "🐧", "🦉", "🦋", "🐢", "🦄", "🐬", "🦜", "🐻", "🐱", "🐶", "🦓", "🦒"];
const STORAGE_KEY = "geowanderTraveler";

function chooseAnimal() {
  return ANIMAL_EMOJIS[Math.floor(Math.random() * ANIMAL_EMOJIS.length)];
}

function displayTraveler(name, animal) {
  const identity = `${animal} ${name} The Traveler`;
  $("#brandName").textContent = identity;
  $("#footerBrand").textContent = `GeoWander · ${animal} ${name}`;
  $("#personalGreeting").textContent = `Welcome, ${name}! Your next adventure is waiting. Explore countries, uncover extraordinary places, and collect fascinating facts about our world.`;
}

function enterWebsite(name, animal) {
  $("#brandName").textContent = `${animal} ${name} The Traveler`;
  $("#footerBrand").textContent = `${name} The Traveler`;
  $("#personalGreeting").textContent = `Welcome, ${name}!`;

  $("#welcomeScreen").hidden = true;
  $("#siteContent").hidden = false;
}

function initializeWelcome() {
  // Always show the welcome screen when the page loads.
  $("#welcomeScreen").hidden = false;
  $("#siteContent").hidden = true;

  $("#nameForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("#travelerName").value.trim().replace(/\s+/g, " ");

    if (!name) {
      $("#nameError").textContent = "Please enter your name to continue.";
      $("#travelerName").focus();
      return;
    }

    const animal = chooseAnimal();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, animal }));

    // Move to the main website.
    enterWebsite(name, animal);
  });
}

  $("#nameForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#travelerName").value.trim().replace(/\s+/g, " ");
    if (!name) {
      $("#nameError").textContent = "Please enter your name to continue.";
      $("#travelerName").focus();
      return;
    }
    const animal = chooseAnimal();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, animal }));
    enterWebsite(name, animal);
  });

const toast = (message) => {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};

async function showCountry(query) {
  if (!query || !query.trim()) {
    toast("Enter a country name to begin exploring.");
    return;
  }
  const modal = $("#countryModal");
  $("#modalName").textContent = "Finding your destination…";
  $("#modalDescription").textContent = "Looking up country information.";
  $("#modalCapital").textContent = $("#modalPopulation").textContent = $("#modalRegion").textContent = "—";
  $("#modalExtra").textContent = "";
  $("#modalFlagImage").style.display = "none";
  modal.classList.add("open");

  try {
    const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(query.trim())}?fullText=true`);
    if (!response.ok) throw new Error("Country not found");
    const data = await response.json();
    const country = data[0];
    const name = country.name?.common || query;
    $("#modalName").textContent = `${country.flag || "🌍"} ${name}`;
    $("#modalDescription").textContent = country.name?.official
      ? `Official name: ${country.name.official}. ${country.subregion ? `Located in ${country.subregion}.` : ""}`
      : "Discover this country.";
    $("#modalCapital").textContent = country.capital?.[0] || "No capital listed";
    $("#modalPopulation").textContent = country.population ? new Intl.NumberFormat().format(country.population) : "—";
    $("#modalRegion").textContent = country.region || "—";
    const languages = country.languages ? Object.values(country.languages).join(", ") : "Not listed";
    const currencies = country.currencies
      ? Object.values(country.currencies).map(item => `${item.name} (${item.symbol || ""})`).join(", ")
      : "Not listed";
    $("#modalExtra").textContent = `Languages: ${languages}. Currency: ${currencies}.`;
    if (country.flags?.png) {
      $("#modalFlagImage").src = country.flags.png;
      $("#modalFlagImage").alt = `${name} flag`;
      $("#modalFlagImage").style.display = "block";
    }
    if (country.latlng?.length === 2 && window.geoWanderMap) {
      window.geoWanderMap.flyTo(country.latlng, 4, { duration: 1.2 });
    }
  } catch (_) {
    $("#modalName").textContent = "We couldn't find that country";
    $("#modalDescription").textContent = "Check the spelling or try the country's common English name.";
    $("#modalExtra").textContent = "Country information is provided by REST Countries. An internet connection is required.";
  }
}

function initializeMap() {
  if (!window.L || !$("#worldMap")) return;
  const map = L.map("worldMap", { scrollWheelZoom: false, worldCopyJump: true }).setView([22, 12], 2);
  window.geoWanderMap = map;
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: "abcd", maxZoom: 19
  }).addTo(map);
  map.on("click", () => map.scrollWheelZoom.enable());

  const places = [
    { name:"Lagos, Nigeria", country:"Nigeria", coords:[6.5244,3.3792], note:"A major coastal city and one of Africa’s largest urban centres." },
    { name:"Tokyo, Japan", country:"Japan", coords:[35.6762,139.6503], note:"A dynamic metropolis where contemporary culture meets deep tradition." },
    { name:"Rome, Italy", country:"Italy", coords:[41.9028,12.4964], note:"A city shaped by layers of history, art and architecture." },
    { name:"Reykjavík, Iceland", country:"Iceland", coords:[64.1466,-21.9426], note:"A northern capital surrounded by dramatic volcanic landscapes." },
    { name:"Rio de Janeiro, Brazil", country:"Brazil", coords:[-22.9068,-43.1729], note:"A coastal city framed by mountains, beaches and iconic landmarks." },
    { name:"Marrakech, Morocco", country:"Morocco", coords:[31.6295,-7.9811], note:"Known for its historic medina, gardens and lively markets." },
    { name:"Sydney, Australia", country:"Australia", coords:[-33.8688,151.2093], note:"A harbour city with famous beaches and a striking waterfront." },
    { name:"New York, United States", country:"United States", coords:[40.7128,-74.0060], note:"A global city of neighbourhoods, culture and landmarks." }
  ];
  const markerIcon = L.divIcon({
    className: "custom-marker",
    html: '<div style="width:15px;height:15px;background:#b9ef78;border:3px solid #163d35;border-radius:50%;box-shadow:0 2px 9px #163d3580"></div>',
    iconSize: [15,15], iconAnchor: [7,7]
  });
  places.forEach(place => {
    L.marker(place.coords, { icon: markerIcon }).addTo(map)
      .bindPopup(`<strong>${place.name}</strong><br><span style="color:#68716b">${place.note}</span><br><a href="#" class="map-country-link" data-country="${place.country}" style="display:inline-block;margin-top:8px;color:#163d35;font-weight:700">Discover ${place.country} →</a>`);
  });
  map.on("popupopen", event => {
    const link = event.popup.getElement().querySelector(".map-country-link");
    if (link) link.addEventListener("click", event => {
      event.preventDefault();
      showCountry(link.dataset.country);
    });
  });
}

function initializeInteractions() {
  $("#searchForm").addEventListener("submit", event => {
    event.preventDefault();
    showCountry($("#countrySearch").value);
  });

  document.querySelectorAll(".destination").forEach(card => {
    card.addEventListener("click", () => showCountry(card.dataset.country));
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showCountry(card.dataset.country);
      }
    });
  });

  $("#closeModal").addEventListener("click", () => $("#countryModal").classList.remove("open"));
  $("#countryModal").addEventListener("click", event => {
    if (event.target.id === "countryModal") event.currentTarget.classList.remove("open");
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") $("#countryModal").classList.remove("open");
  });

  const facts = [
    "The Pacific Ocean is larger than all of Earth's land area combined. That is a lot of blue.",
    "Africa is the only continent that stretches across all four hemispheres.",
    "Canada has the world's longest coastline, stretching along three oceans.",
    "The Andes form the longest continental mountain range on Earth.",
    "The Sahara is the largest hot desert in the world."
  ];
  let factIndex = 0;
  setInterval(() => {
    factIndex = (factIndex + 1) % facts.length;
    $("#factText").textContent = facts[factIndex];
  }, 7000);
}

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  initializeWelcome();
  initializeMap();
  initializeInteractions();
});

// this is for the footer
document.addEventListener("DOMContentLoaded", () => {
  // 1. Auto-update copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Subtle magnetic hover effect on social links
  const magneticLinks = document.querySelectorAll("[data-magnetic]");

  magneticLinks.forEach((link) => {
    link.addEventListener("mousemove", (e) => {
      const rect = link.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      link.style.transform = `translate(${x * 0.25}px, ${y * 0.35 - 3}px)`;
    });

    link.addEventListener("mouseleave", () => {
      link.style.transform = "";
    });
  });
});