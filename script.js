document.addEventListener("DOMContentLoaded", () => {
  // --- DEFAULT SETTINGS ---
  const defaultShortcuts = [
    { name: "GitHub", url: "https://github.com", icon: "github-logo" },
    { name: "YouTube", url: "https://youtube.com", icon: "youtube-logo" },
    { name: "Reddit", url: "https://reddit.com", icon: "reddit-logo" },
    { name: "X", url: "https://x.com", icon: "twitter-logo" },
    { name: "Amazon", url: "https://amazon.com", icon: "amazon-logo" },
    { name: "ChatGPT", url: "https://chatgpt.com", icon: "robot" },
    { name: "Discord", url: "https://discord.com", icon: "discord-logo" },
    { name: "Figma", url: "https://figma.com", icon: "figma-logo" },
    { name: "Spotify", url: "https://open.spotify.com", icon: "spotify-logo" },
  ];

  let settings = {
    theme: "theme-liquid",
    color: "#8b5cf6",
    searchEngine: "google",
    clockFormat: "24",
    username: "homieboss",
    avatarMain: "assets/avatar-local.svg",
    avatarMini: "assets/avatar-local.svg",
    stat1Label: "Productivity",
    stat1Value: 20,
    stat2Label: "Life",
    stat2Value: 50,
    shortcuts: defaultShortcuts,
    customBackground: "particles", // New custom background setting (default to 3D particles)
    waterRipples: "enabled",
    colorScheme: "dark", // Default to dark mode
    unlockTier: 0, // 0: Free, 1: Support (Colors), 2: Pro (Everything)
    layout: "layout-classic", // Default structural layout
  };

  let typingTimeout;

  // --- LOAD EXISTING SETTINGS ---
  const savedSettings = localStorage.getItem("liquid-homie-settings");
  let storedSettings = {};
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        storedSettings = parsed;
        settings = { ...settings, ...storedSettings };
      }
    } catch (e) {
      console.error("Error loading settings:", e);
    }
  }

  // Migrate only the previous built-in remote avatars; leave explicit custom
  // image choices intact. Fresh and legacy default tabs use a local avatar.
  if (settings.avatarMain === "https://api.dicebear.com/7.x/notionists/svg?seed=Homie2")
    settings.avatarMain = "assets/avatar-local.svg";
  if (settings.avatarMini === "https://api.dicebear.com/7.x/notionists/svg?seed=Boss")
    settings.avatarMini = "assets/avatar-local.svg";

  // Older standalone keys are fallback values only. A successfully saved
  // settings record stays authoritative even if removing old keys failed.
  if (!Object.hasOwn(storedSettings, "theme") && localStorage.getItem("liquid-homie-theme"))
    settings.theme = localStorage.getItem("liquid-homie-theme");
  if (!Object.hasOwn(storedSettings, "color") && localStorage.getItem("liquid-homie-color"))
    settings.color = localStorage.getItem("liquid-homie-color");

  // --- RENDER APP BASED ON SETTINGS ---
  function renderApp(config = settings) {
    // GSAP Entry Animation
    gsap.from(".glass-panel, .search-box, .shortcut-item", {
      opacity: 0,
      y: 20,
      duration: 1,
      stagger: 0.05,
      ease: "power4.out",
      clearProps: "all"
    });

    // Theme & Color
    document.body.classList.remove(
      "theme-liquid",
      "theme-glassmorphism",
      "theme-material",
      "theme-neumorphism",
      "theme-cyber",
      "theme-aurora"
    );
    document.body.classList.add(settings.theme);

    // Color Scheme (Light/Dark)
    if (config.colorScheme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }

    // Structural Layout
    document.body.classList.remove(
      "layout-classic",
      "layout-bento",
      "layout-minimal",
      "layout-spatial",
      "layout-orbital",
      "layout-cyber"
    );
    document.body.classList.add(config.layout || "layout-classic");

    // Determine contrasting text color for bright accents
    const lightColors = ["#10b981", "#eab308"]; // Green and Yellow
    const textColor = lightColors.includes(config.color)
      ? "#1f2937"
      : "#ffffff";

    document.documentElement.style.setProperty(
      "--primary-text-color",
      textColor,
    );
    document.documentElement.style.setProperty(
      "--primary-color",
      config.color,
    );

    // Custom Background Logic
    const bgElement = document.querySelector(".liquid-bg");
    const blobs = document.querySelectorAll(".blob");
    const canvasContainer = document.getElementById('three-canvas-container');

    if (config.customBackground === "particles") {
      document.body.classList.add('particles-active');
      bgElement.style.backgroundImage = "";
      blobs.forEach((blob) => (blob.style.display = "none"));
      if (canvasContainer) canvasContainer.style.display = 'block';
    } else if (config.customBackground && config.customBackground.trim() !== "") {
      document.body.classList.remove('particles-active');
      if (canvasContainer) canvasContainer.style.display = 'none';
      bgElement.style.backgroundImage = `url(${config.customBackground})`;
      bgElement.style.backgroundSize = "cover";
      bgElement.style.backgroundPosition = "center";
      blobs.forEach((blob) => (blob.style.display = "none"));
    } else {
      document.body.classList.remove('particles-active');
      if (canvasContainer) canvasContainer.style.display = 'none';
      bgElement.style.backgroundImage = ""; // reset to CSS default
      // Only show blobs if we are in a theme that uses them (Liquid)
      if (config.theme === "theme-liquid") {
        blobs.forEach((blob) => (blob.style.display = "block"));
      } else {
        blobs.forEach((blob) => (blob.style.display = "none"));
      }
    }

    // Water Ripple Logic
    const svgDistortion = document.getElementById("water-distortion");
    if (config.waterRipples === "disabled") {
      if (svgDistortion) {
        // Disable the displacement map so no ripples occur visually
        svgDistortion
          .querySelector("feDisplacementMap")
          .setAttribute("scale", "0");
      }
    } else {
      if (svgDistortion) {
        // Re-enable the displacement map
        svgDistortion
          .querySelector("feDisplacementMap")
          .setAttribute("scale", "100");
      }
    }

    // Profile Details
    const usernameEls = document.querySelectorAll(".username");
    usernameEls.forEach((el) => (el.textContent = config.username));
    document.querySelector(".profile-btn img").src = config.avatarMain;
    document.querySelector(".avatar img").src = config.avatarMini;

    // Stats
    const statLabels = document.querySelectorAll(".stat-label");
    if (statLabels.length >= 2) {
      statLabels[0].textContent = `${config.stat1Label} ${config.stat1Value}%`;
      statLabels[1].textContent = `${config.stat2Label} ${config.stat2Value}%`;

      const statFills = document.querySelectorAll(".progress-fill");
      statFills[0].style.width = `${config.stat1Value}%`;
      statFills[1].style.width = `${config.stat2Value}%`;
    }

    // Shortcuts Grid
    const shortcutsGrid = document.querySelector(".shortcuts-grid");
    shortcutsGrid.innerHTML = "";
    config.shortcuts.forEach((sc) => {
      const a = document.createElement("a");
      a.href = sc.url;
      a.className = "glass-btn shortcut-btn shortcut-item";
      const icon = document.createElement("i");
      icon.className = `ph ph-${sc.icon || "link"}`;
      a.appendChild(icon);
      a.appendChild(document.createTextNode(` ${sc.name}`));
      shortcutsGrid.appendChild(a);

      // Magnetic Hover Effect
      a.addEventListener('mousemove', (e) => {
          const rect = a.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          
          gsap.to(a, {
              x: x * 0.3,
              y: y * 0.3,
              duration: 0.4,
              ease: "power2.out"
          });
      });

      a.addEventListener('mouseleave', () => {
          gsap.to(a, {
              x: 0,
              y: 0,
              duration: 0.6,
              ease: "elastic.out(1, 0.3)"
          });
      });
    });

    updateClock(); // Refresh format immediately
  }

  // --- CLOCK ---
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");

    const actSettings = settingsModal && settingsModal.classList.contains("active") ? tempSettings : settings;
    if (actSettings.clockFormat === "12") {
      const ampm = hours >= 12 ? " PM" : " AM";
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 should be 12
      document.getElementById("time").textContent =
        `${hours}:${minutes}${ampm}`;
      document.getElementById("time").style.fontSize = "4.5rem"; // Reduce slightly to fit AM/PM
    } else {
      hours = String(hours).padStart(2, "0");
      document.getElementById("time").textContent = `${hours}:${minutes}`;
      document.getElementById("time").style.fontSize = "6rem";
    }

    const options = { day: "numeric", month: "short" };
    const dateString = now.toLocaleDateString("en-GB", options);
    document.getElementById("date").textContent = dateString;
  }
  setInterval(updateClock, 1000);

  // --- SEARCH ---
  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");

  function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
      const currentSettings = settingsModal.classList.contains("active") ? tempSettings : settings;
      let url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      if (currentSettings.searchEngine === "duckduckgo")
        url = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
      if (currentSettings.searchEngine === "bing")
        url = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
      window.location.href = url;
    }
  }

  searchBtn.addEventListener("click", performSearch);
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") performSearch();
  });

  // Auto-focus search input
  searchInput.focus();

  // --- OPTIONAL WEATHER: independent from ordinary profile/theme settings ---
  // A versioned, dedicated consent key prevents migration or saving unrelated
  // preferences from opting in. Location and forecast data remain in memory.
  const WEATHER_CONSENT = "liquid-homie-weather-consent-v1";
  const weatherToggle = document.getElementById("weather-toggle");
  const weatherSettingStatus = document.getElementById("weather-setting-status");
  const usesFirefoxPermissions = typeof browser !== "undefined" &&
    typeof browser.runtime?.getBrowserInfo === "function";
  const firefoxPermissions = usesFirefoxPermissions ? browser.permissions : null;
  const weatherPermission = { data_collection: ["locationInfo", "personallyIdentifyingInfo"] };
  let weatherEnabled = false;
  let weatherController = null;

  function hasWeatherConsent() {
    try { return localStorage.getItem(WEATHER_CONSENT) === "granted"; }
    catch { return false; }
  }

  function weatherDisplay(location, temp, description, icon) {
    document.getElementById("w-loc").textContent = location;
    document.getElementById("w-temp").textContent = temp;
    document.getElementById("w-desc").textContent = description;
    document.getElementById("w-icon").className = `ph ph-${icon} weather-icon`;
  }

  function updateWeatherToggle(message) {
    weatherToggle.textContent = weatherEnabled ? "Disable weather" : "Enable weather";
    weatherToggle.setAttribute("aria-pressed", String(weatherEnabled));
    weatherSettingStatus.textContent = message;
  }

  function stopWeather(message = "Weather is off. Changes take effect immediately.") {
    weatherEnabled = false;
    weatherController?.abort();
    weatherController = null;
    weatherDisplay("Location hidden", "--", "Weather off", "cloud");
    updateWeatherToggle(message);
  }

  function removeWeatherConsent() {
    try { localStorage.removeItem(WEATHER_CONSENT); return !hasWeatherConsent(); }
    catch {
      try { localStorage.setItem(WEATHER_CONSENT, "denied"); return !hasWeatherConsent(); }
      catch { return false; }
    }
  }

  async function fetchWeather() {
    if (!weatherEnabled || !hasWeatherConsent()) return;
    weatherController?.abort();
    const controller = new AbortController();
    weatherController = controller;
    const active = () => weatherEnabled && hasWeatherConsent() &&
      weatherController === controller && !controller.signal.aborted;
    const unavailable = () => {
      weatherDisplay("Location unavailable", "--", "Weather unavailable", "cloud");
      updateWeatherToggle("Weather is on, but the forecast is unavailable. Disable and re-enable to retry.");
    };
    weatherDisplay("Locating…", "--", "Loading weather", "cloud");
    updateWeatherToggle("Weather is on. Disable to stop future requests.");
    const timeout = setTimeout(() => {
      if (active()) { controller.abort(); unavailable(); }
    }, 10000);
    const request = {
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      redirect: "error"
    };

    try {
      const locRes = await fetch("https://ipapi.co/json/", request);
      if (!active()) return;
      if (!locRes.ok) throw new Error("Location unavailable");
      const loc = await locRes.json();
      if (!active()) return;
      if (typeof loc.city !== "string" || !loc.city.trim() ||
          !Number.isFinite(loc.latitude) || Math.abs(loc.latitude) > 90 ||
          !Number.isFinite(loc.longitude) || Math.abs(loc.longitude) > 180) {
        throw new Error("Invalid location response");
      }
      const weatherURL = new URL("https://api.open-meteo.com/v1/forecast");
      weatherURL.search = new URLSearchParams({
        latitude: String(loc.latitude),
        longitude: String(loc.longitude),
        current_weather: "true"
      });
      // Consent may have been withdrawn while resolving the location request.
      if (!active()) return;
      const forecast = await fetch(weatherURL.toString(), request);
      if (!active()) return;
      if (!forecast.ok) throw new Error("Forecast unavailable");
      const data = await forecast.json();
      if (!active()) return;
      const weather = data.current_weather;
      if (!weather || !Number.isFinite(weather.temperature) ||
          !Number.isInteger(weather.weathercode)) throw new Error("Invalid forecast response");
      const code = weather.weathercode;
      let icon = "cloud", description = "Cloudy";
      if (code === 0) { icon = "sun"; description = "Clear sky"; }
      else if (code >= 1 && code <= 3) { icon = "cloud-sun"; description = "Partly"; }
      else if (code >= 45 && code <= 48) { icon = "cloud-fog"; description = "Fog"; }
      else if (code >= 51 && code <= 67) { icon = "cloud-rain"; description = "Rain"; }
      else if (code >= 71 && code <= 82) { icon = "cloud-snow"; description = "Snow"; }
      else if (code >= 95) { icon = "cloud-lightning"; description = "Storm"; }
      weatherDisplay(loc.city, String(Math.round(weather.temperature)), description, icon);
    } catch {
      // No raw IP, location, response body or provider errors are logged.
      if (active()) unavailable();
    } finally {
      clearTimeout(timeout);
      if (weatherController === controller) weatherController = null;
    }
  }

  async function initializeWeather() {
    stopWeather();
    if (!hasWeatherConsent()) return;
    weatherToggle.disabled = true;
    try {
      // Firefox 140+ provides an additional native optional data permission.
      // Absence, denial, revocation or API failure fails closed.
      if (usesFirefoxPermissions &&
          !(await firefoxPermissions?.contains(weatherPermission))) {
        removeWeatherConsent();
        stopWeather("Weather is off. Browser data permission was not granted.");
        return;
      }
      if (!hasWeatherConsent()) return;
      weatherEnabled = true;
      void fetchWeather();
    } catch {
      removeWeatherConsent();
      stopWeather("Weather is off. Browser data permission could not be checked.");
    } finally {
      weatherToggle.disabled = false;
    }
  }

  weatherToggle.addEventListener("click", async () => {
    if (weatherEnabled || hasWeatherConsent()) {
      const removed = removeWeatherConsent();
      // Abort first, even if persistent storage or the native API fails.
      stopWeather(removed ? "Weather is off. Changes take effect immediately." :
        "Weather stopped in this tab, but the saved choice could not be cleared.");
      if (usesFirefoxPermissions) {
        try { await firefoxPermissions?.remove(weatherPermission); } catch { /* local opt-out remains */ }
      }
      return;
    }

    weatherToggle.disabled = true;
    try {
      // Call directly from the explicit user click (Firefox requires activation).
      if (usesFirefoxPermissions &&
          !(await firefoxPermissions?.request(weatherPermission))) {
        stopWeather("Weather is off. Browser data permission was declined.");
        return;
      }
      localStorage.setItem(WEATHER_CONSENT, "granted");
      if (!hasWeatherConsent()) throw new Error("Consent not saved");
      weatherEnabled = true;
      void fetchWeather();
    } catch {
      stopWeather("Weather is off. Consent could not be saved or permission was unavailable.");
    } finally {
      weatherToggle.disabled = false;
    }
  });

  // A reset in another tab or native permission revocation must stop this tab,
  // including an in-flight location lookup. Opt-in elsewhere does not start a
  // new request in an already open tab.
  window.addEventListener("storage", event => {
    if (event.key !== WEATHER_CONSENT && event.key !== null) return;
    if (!hasWeatherConsent()) {
      stopWeather();
    } else if (!weatherEnabled) {
      weatherEnabled = true;
      weatherDisplay("Location hidden", "--", "Reload for weather", "cloud");
      updateWeatherToggle("Weather was enabled in another tab. Open a new tab for a forecast.");
    }
  });
  firefoxPermissions?.onRemoved?.addListener(permissions => {
    if (permissions.data_collection?.some(item => weatherPermission.data_collection.includes(item))) {
      removeWeatherConsent();
      stopWeather("Weather is off. Browser data permission was withdrawn.");
    }
  });
  void initializeWeather();

  // --- TYPING EFFECT ---
  const phrases = [
    "Search for something...",
    "Get it done.",
    "What's on your mind?",
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingElement = document.getElementById("typing-text");

  function typeEffect() {
    const currentPhrase = phrases[phraseIndex];
    if (isDeleting) {
      typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 50 : 100;
    if (!isDeleting && charIndex === currentPhrase.length) {
      typeSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 500;
    }
    typingTimeout = setTimeout(typeEffect, typeSpeed);
  }
  typingTimeout = setTimeout(typeEffect, 1000);

  // --- MODAL & SETTINGS LOGIC ---
  const settingsModal = document.getElementById("settings-modal");
  const openSettingsBtn = document.getElementById("open-settings");
  const closeSettingsBtn = document.getElementById("close-settings");
  const saveSettingsBtn = document.getElementById("save-settings");
  const settingsSaveStatus = document.getElementById("settings-save-status");

  let tempSettings = { ...settings };

  // Tab Navigation
  const tabBtns = document.querySelectorAll(".settings-tab-btn");
  const tabContents = document.querySelectorAll(".settings-tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Initialize Modal Inputs
  function populateModal() {
    tempSettings = JSON.parse(JSON.stringify(settings)); // Deep copy
    settingsSaveStatus.textContent = "";

    // Appearance & Pro Locks
    const tier = settings.unlockTier || 0;
    
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === tempSettings.theme);

      // Themes are tier 2 (Pro)
      const lockIcon = btn.querySelector(".pro-lock");
      if (lockIcon) {
        if (tier >= 2) {
          lockIcon.classList.add("hidden");
        } else {
          lockIcon.classList.remove("hidden");
        }
      }
    });

    document.querySelectorAll(".layout-btn").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.dataset.layout === (tempSettings.layout || "layout-classic"),
      );

      // Layouts are tier 2 (Pro)
      const lockIcon = btn.querySelector(".pro-lock");
      if (lockIcon) {
        if (tier >= 2) {
          lockIcon.classList.add("hidden");
        } else {
          lockIcon.classList.remove("hidden");
        }
      }
    });

    document.querySelectorAll(".color-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.color === tempSettings.color);
      
      // Colors are tier 1 (Support)
      const lockIcon = btn.querySelector(".pro-lock");
      if (lockIcon) {
        if (tier >= 1) {
          lockIcon.classList.add("hidden");
        } else {
          lockIcon.classList.remove("hidden");
        }
      }
    });

    // Funding Progress (Fake initial progress to encourage contributions)
    updateFundingProgress(12550, 50000);
    document.getElementById("setting-search-engine").value =
      tempSettings.searchEngine;
    document.getElementById("setting-clock-format").value =
      tempSettings.clockFormat;
    document.getElementById("setting-color-scheme").value =
      tempSettings.colorScheme || "dark";
    document.getElementById("setting-water-ripples").value =
      tempSettings.waterRipples || "enabled";

    // Profile
    document.getElementById("setting-username").value = tempSettings.username;
    document.getElementById("setting-avatar-main").value =
      tempSettings.avatarMain;
    document.getElementById("setting-avatar-mini").value =
      tempSettings.avatarMini;

    // Widgets
    document.getElementById("setting-stat1-label").value =
      tempSettings.stat1Label;
    document.getElementById("setting-stat1-value").value =
      tempSettings.stat1Value;
    document.getElementById("setting-stat2-label").value =
      tempSettings.stat2Label;
    document.getElementById("setting-stat2-value").value =
      tempSettings.stat2Value;

    // Custom Background inputs
    document.getElementById("setting-bg-url").value =
      tempSettings.customBackground || "";
    const bgUploadText = document.getElementById("bg-upload-text");
    bgUploadText.innerHTML = ""; // Clear existing content
    
    const bgIcon = document.createElement("i");
    if (tempSettings.customBackground && tempSettings.customBackground.startsWith("data:image")) {
      bgIcon.className = "ph ph-check";
      bgUploadText.appendChild(bgIcon);
      bgUploadText.appendChild(document.createTextNode(" Image Uploaded"));
    } else {
      bgIcon.className = "ph ph-upload";
      bgUploadText.appendChild(bgIcon);
      bgUploadText.appendChild(document.createTextNode(" Or Upload from Disk"));
    }

    renderShortcutsManager();
  }

  // Render Shortcuts Editor
  const shortcutsManagerList = document.getElementById(
    "shortcuts-manager-list",
  );
  function renderShortcutsManager() {
    shortcutsManagerList.innerHTML = "";
    tempSettings.shortcuts.forEach((sc, index) => {
      const item = document.createElement("div");
      item.className = "shortcut-edit-item";
      
      const inputName = document.createElement("input");
      inputName.type = "text";
      inputName.className = "settings-input";
      inputName.placeholder = "Name";
      inputName.value = sc.name;
      inputName.dataset.idx = index;
      inputName.dataset.field = "name";
      inputName.style.flex = "1";
      item.appendChild(inputName);

      const inputUrl = document.createElement("input");
      inputUrl.type = "text";
      inputUrl.className = "settings-input";
      inputUrl.placeholder = "URL";
      inputUrl.value = sc.url;
      inputUrl.dataset.idx = index;
      inputUrl.dataset.field = "url";
      inputUrl.style.flex = "2";
      item.appendChild(inputUrl);

      const inputIcon = document.createElement("input");
      inputIcon.type = "text";
      inputIcon.className = "settings-input";
      inputIcon.placeholder = "Icon (ph-xxx)";
      inputIcon.value = sc.icon;
      inputIcon.dataset.idx = index;
      inputIcon.dataset.field = "icon";
      inputIcon.style.flex = "1";
      item.appendChild(inputIcon);

      const delBtn = document.createElement("button");
      delBtn.className = "icon-btn del-shortcut-btn";
      delBtn.dataset.idx = index;
      delBtn.title = "Remove";
      const delIcon = document.createElement("i");
      delIcon.className = "ph ph-trash";
      delBtn.appendChild(delIcon);
      item.appendChild(delBtn);

      shortcutsManagerList.appendChild(item);
    });

    // Input change listeners
    shortcutsManagerList.querySelectorAll("input").forEach((input) => {
      input.addEventListener("input", (e) => {
        const idx = e.target.dataset.idx;
        const field = e.target.dataset.field;
        tempSettings.shortcuts[idx][field] = e.target.value;
      });
    });

    // Delete listeners
    shortcutsManagerList
      .querySelectorAll(".del-shortcut-btn")
      .forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const idx = e.currentTarget.dataset.idx;
          tempSettings.shortcuts.splice(idx, 1);
          renderShortcutsManager();
        });
      });
  }

  // Funding Progress Logic (Hidden amounts)
  function updateFundingProgress(current, goal) {
    const progressEl = document.getElementById("funding-progress");
    const textEl = document.getElementById("funding-text");
    if (!progressEl) return;

    // Hide explicit text as per user request
    if (textEl) textEl.style.display = "none";

    // Show a fixed visual progress (e.g. 45% as approved in plan)
    const percentage = 45; 

    // Add a slight delay for the animation
    setTimeout(() => {
      progressEl.style.width = `${percentage}%`;
    }, 100);
  }

  // Support Developer Click (Opens link, doesn't unlock instantly)
  const btnSupport = document.getElementById("btn-support");
  if (btnSupport) {
    btnSupport.addEventListener("click", () => {
      // Just let the link open
    });
  }

  // Secure Unlock Logic
  const btnVerify = document.getElementById("btn-verify-code");
  const unlockInput = document.getElementById("unlock-code-input");
  const unlockMsg = document.getElementById("unlock-message");

  if (btnVerify) {
    btnVerify.addEventListener("click", () => {
      const code = unlockInput.value.trim().toUpperCase();

      if (code.startsWith("PRO_") || code === "HOMIE_PRO" || code === "LIQUID_2026") {
        settings.unlockTier = 2; // Full Pro
        localStorage.setItem("liquid-homie-settings", JSON.stringify(settings));
        unlockMsg.textContent = "Pro Lifetime Unlocked! Everything is yours.";
        unlockMsg.style.color = "#8b5cf6";
        unlockInput.value = "";
        populateModal();
        renderApp();
      } else if (code.startsWith("SUPP_") || code === "DEV_SUPPORT") {
        // Don't downgrade if they already have Pro
        if (settings.unlockTier < 1) {
          settings.unlockTier = 1; // Support only (Colors)
          localStorage.setItem("liquid-homie-settings", JSON.stringify(settings));
          unlockMsg.textContent = "Support Unlocked! Premium Colors are now yours.";
          unlockMsg.style.color = "#3b82f6";
          unlockInput.value = "";
          populateModal();
          renderApp();
        } else if (settings.unlockTier === 1) {
          unlockMsg.textContent = "Support tier already active!";
          unlockMsg.style.color = "#3b82f6";
        } else {
          unlockMsg.textContent = "You already have the full Pro license!";
          unlockMsg.style.color = "#8b5cf6";
        }
      } else if (code === "") {
        unlockMsg.textContent = "Please enter a code.";
        unlockMsg.style.color = "var(--text-muted)";
      } else {
        unlockMsg.textContent = "Invalid Code. Secure one from the website.";
        unlockMsg.style.color = "#ef4444";
      }
    });
  }
  document.getElementById("btn-add-shortcut").addEventListener("click", () => {
    tempSettings.shortcuts.push({
      name: "New Link",
      url: "https://",
      icon: "link",
    });
    renderShortcutsManager();
    // Auto-scroll to the bottom so the user sees the newly added input row
    const container = document.getElementById("shortcuts-manager-list");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  });

  // Modal event listeners
  openSettingsBtn.addEventListener("click", () => {
    populateModal();
    settingsModal.classList.add("active");
  });

  const closeModal = () => {
    settingsModal.classList.remove("active");
    settingsSaveStatus.textContent = "";
    renderApp(settings); // Discard any unsaved preview on close.
  };
  closeSettingsBtn.addEventListener("click", closeModal);

  // Live Theme/Color preview in modal
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".theme-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.theme = btn.dataset.theme;
      renderApp(tempSettings); // Live preview
    });
  });

  // Live Layout preview in modal
  document.querySelectorAll(".layout-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".layout-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.layout = btn.dataset.layout;
      renderApp(tempSettings); // Live preview
    });
  });

  document.querySelectorAll(".color-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".color-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.color = btn.dataset.color;
      renderApp(tempSettings); // Live preview
    });
  });

  // Custom Background Event Listeners
  const settingBgUrlInput = document.getElementById("setting-bg-url");
  const settingBgUploadInput = document.getElementById("setting-bg-file");
  const bgUploadText = document.getElementById("bg-upload-text");
  const btnClearBg = document.getElementById("btn-bg-clear");
  const btnEnableParticles = document.getElementById("btn-enable-particles");

  if (btnEnableParticles) {
    btnEnableParticles.addEventListener("click", () => {
      tempSettings.customBackground = "particles";
      settingBgUrlInput.value = "";
      settingBgUploadInput.value = "";
      bgUploadText.innerHTML = '<i class="ph ph-upload"></i> Or Upload from Disk';
      renderApp(); // Live preview
    });
  }

  settingBgUrlInput.addEventListener("input", (e) => {
    tempSettings.customBackground = e.target.value;
    // Clear file input if URL is entered
    if (e.target.value) {
      settingBgUploadInput.value = "";
      bgUploadText.innerHTML =
        '<i class="ph ph-upload"></i> Or Upload from Disk';
    }
  });

  settingBgUploadInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        tempSettings.customBackground = event.target.result;
        settingBgUrlInput.value = ""; // Clear URL input if file is uploaded
        bgUploadText.innerHTML = '<i class="ph ph-check"></i> Image Uploaded';
      };
      reader.readAsDataURL(file);
    } else {
      tempSettings.customBackground = "";
      bgUploadText.innerHTML =
        '<i class="ph ph-upload"></i> Or Upload from Disk';
    }
  });

  btnClearBg.addEventListener("click", () => {
    tempSettings.customBackground = "";
    settingBgUrlInput.value = "";
    settingBgUploadInput.value = "";
    document.body.classList.remove('particles-active');
    bgUploadText.innerHTML = '<i class="ph ph-upload"></i> Or Upload from Disk';
    renderApp(); // Live preview
  });

  // Save changes
  saveSettingsBtn.addEventListener("click", () => {
    // Build a draft without changing the last committed settings object.
    const nextSettings = { ...settings };
    nextSettings.theme = tempSettings.theme;
    nextSettings.color = tempSettings.color;
    nextSettings.searchEngine = document.getElementById(
      "setting-search-engine",
    ).value;
    nextSettings.clockFormat = document.getElementById(
      "setting-clock-format",
    ).value;
    nextSettings.colorScheme = document.getElementById(
      "setting-color-scheme",
    ).value;
    nextSettings.waterRipples = document.getElementById(
      "setting-water-ripples",
    ).value;

    nextSettings.username =
      document.getElementById("setting-username").value || settings.username;
    nextSettings.avatarMain =
      document.getElementById("setting-avatar-main").value ||
      nextSettings.avatarMain;
    nextSettings.avatarMini =
      document.getElementById("setting-avatar-mini").value ||
      nextSettings.avatarMini;

    nextSettings.stat1Label =
      document.getElementById("setting-stat1-label").value ||
      nextSettings.stat1Label;
    nextSettings.stat1Value =
      parseInt(document.getElementById("setting-stat1-value").value) || 0;
    nextSettings.stat2Label =
      document.getElementById("setting-stat2-label").value ||
      nextSettings.stat2Label;
    nextSettings.stat2Value =
      parseInt(document.getElementById("setting-stat2-value").value) || 0;

    nextSettings.shortcuts = JSON.parse(JSON.stringify(tempSettings.shortcuts));
    nextSettings.customBackground = tempSettings.customBackground;
    nextSettings.layout = tempSettings.layout;

    // Commit in memory only after persistence succeeds. A quota error (for
    // example a large uploaded image) leaves the draft editable for retry.
    try {
      localStorage.setItem("liquid-homie-settings", JSON.stringify(nextSettings));
    } catch {
      settingsSaveStatus.textContent = "Settings could not be saved. Your previous settings are unchanged. Try a smaller image or free some storage and retry, or close to discard.";
      renderApp(settings);
      return;
    }
    settings = nextSettings;

    // The new settings record now takes precedence. Cleanup is best effort
    // and must not turn a successful write into an apparently failed save.
    try {
      localStorage.removeItem("liquid-homie-theme");
      localStorage.removeItem("liquid-homie-color");
    } catch {
      // Obsolete keys are ignored when the current record contains the field.
    }
    closeModal();
  });

  // Initial render setup
  renderApp();
});
