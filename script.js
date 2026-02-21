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
    avatarMain: "https://api.dicebear.com/7.x/notionists/svg?seed=Homie2",
    avatarMini: "https://api.dicebear.com/7.x/notionists/svg?seed=Boss",
    stat1Label: "Productivity",
    stat1Value: 20,
    stat2Label: "Life",
    stat2Value: 50,
    shortcuts: defaultShortcuts,
    customBackground: "", // New custom background setting
    waterRipples: "enabled",
    colorScheme: "dark", // Default to dark mode
    unlockTier: 0, // 0: Free, 1: Support (Colors), 2: Pro (Everything)
    layout: "layout-classic", // Default structural layout
  };

  // --- LOAD EXISTING SETTINGS ---
  const savedSettings = localStorage.getItem("liquid-homie-settings");
  if (savedSettings) {
    try {
      settings = { ...settings, ...JSON.parse(savedSettings) };
    } catch (e) {
      console.error("Error loading settings:", e);
    }
  }

  // Backwards compatibility if old keys exist
  if (localStorage.getItem("liquid-homie-theme"))
    settings.theme = localStorage.getItem("liquid-homie-theme");
  if (localStorage.getItem("liquid-homie-color"))
    settings.color = localStorage.getItem("liquid-homie-color");

  // --- RENDER APP BASED ON SETTINGS ---
  function renderApp() {
    // Theme & Color
    document.body.classList.remove(
      "theme-liquid",
      "theme-glassmorphism",
      "theme-material",
      "theme-neumorphism",
    );
    document.body.classList.add(settings.theme);

    // Color Scheme (Light/Dark)
    if (settings.colorScheme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }

    // Structural Layout
    document.body.classList.remove(
      "layout-classic",
      "layout-bento",
      "layout-minimal",
    );
    document.body.classList.add(settings.layout || "layout-classic");

    // Determine contrasting text color for bright accents
    const lightColors = ["#10b981", "#eab308"]; // Green and Yellow
    const textColor = lightColors.includes(settings.color)
      ? "#1f2937"
      : "#ffffff";

    document.documentElement.style.setProperty(
      "--primary-text-color",
      textColor,
    );
    document.documentElement.style.setProperty(
      "--primary-color",
      settings.color,
    );

    // Custom Background Logic
    const bgElement = document.querySelector(".liquid-bg");
    const blobs = document.querySelectorAll(".blob");
    if (settings.customBackground && settings.customBackground.trim() !== "") {
      bgElement.style.backgroundImage = `url(${settings.customBackground})`;
      bgElement.style.backgroundSize = "cover";
      bgElement.style.backgroundPosition = "center";
      blobs.forEach((blob) => (blob.style.display = "none"));
    } else {
      bgElement.style.backgroundImage = ""; // reset to CSS default
      // Only show blobs if we are in a theme that uses them (Liquid)
      if (settings.theme === "theme-liquid") {
        blobs.forEach((blob) => (blob.style.display = "block"));
      } else {
        blobs.forEach((blob) => (blob.style.display = "none"));
      }
    }

    // Water Ripple Logic
    const svgDistortion = document.getElementById("water-distortion");
    if (settings.waterRipples === "disabled") {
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
    usernameEls.forEach((el) => (el.textContent = settings.username));
    document.querySelector(".profile-btn img").src = settings.avatarMain;
    document.querySelector(".avatar img").src = settings.avatarMini;

    // Stats
    const statLabels = document.querySelectorAll(".stat-label");
    if (statLabels.length >= 2) {
      statLabels[0].textContent = `${settings.stat1Label} ${settings.stat1Value}%`;
      statLabels[1].textContent = `${settings.stat2Label} ${settings.stat2Value}%`;

      const statFills = document.querySelectorAll(".progress-fill");
      statFills[0].style.width = `${settings.stat1Value}%`;
      statFills[1].style.width = `${settings.stat2Value}%`;
    }

    // Shortcuts Grid
    const shortcutsGrid = document.querySelector(".shortcuts-grid");
    shortcutsGrid.innerHTML = "";
    settings.shortcuts.forEach((sc) => {
      const a = document.createElement("a");
      a.href = sc.url;
      a.className = "glass-btn shortcut-btn";
      a.innerHTML = `<i class="ph ph-${sc.icon || "link"}"></i> ${sc.name}`;
      shortcutsGrid.appendChild(a);
    });

    updateClock(); // Refresh format immediately
  }

  // --- CLOCK ---
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");

    if (settings.clockFormat === "12") {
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
      let url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      if (settings.searchEngine === "duckduckgo")
        url = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
      if (settings.searchEngine === "bing")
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

  // --- WEATHER ---
  async function fetchWeather() {
    try {
      const locRes = await fetch("http://ip-api.com/json/");
      const locData = await locRes.json();

      if (locData.status === "success") {
        document.getElementById("w-loc").textContent = locData.city;
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${locData.lat}&longitude=${locData.lon}&current_weather=true`,
        );
        const weatherData = await weatherRes.json();

        if (weatherData.current_weather) {
          const temp = Math.round(weatherData.current_weather.temperature);
          const code = weatherData.current_weather.weathercode;
          document.getElementById("w-temp").textContent = temp;

          const weatherIcon = document.getElementById("w-icon");
          const weatherDesc = document.getElementById("w-desc");

          if (code === 0) {
            weatherIcon.className = "ph ph-sun weather-icon";
            weatherDesc.textContent = "Clear sky";
          } else if (code >= 1 && code <= 3) {
            weatherIcon.className = "ph ph-cloud-sun weather-icon";
            weatherDesc.textContent = "Partly";
          } else if (code >= 45 && code <= 48) {
            weatherIcon.className = "ph ph-cloud-fog weather-icon";
            weatherDesc.textContent = "Fog";
          } else if (code >= 51 && code <= 67) {
            weatherIcon.className = "ph ph-cloud-rain weather-icon";
            weatherDesc.textContent = "Rain";
          } else if (code >= 71 && code <= 82) {
            weatherIcon.className = "ph ph-cloud-snow weather-icon";
            weatherDesc.textContent = "Snow";
          } else if (code >= 95) {
            weatherIcon.className = "ph ph-cloud-lightning weather-icon";
            weatherDesc.textContent = "Storm";
          } else {
            weatherIcon.className = "ph ph-cloud weather-icon";
            weatherDesc.textContent = "Cloudy";
          }
        }
      } else {
        document.getElementById("w-loc").textContent = "Unknown";
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
      document.getElementById("w-loc").textContent = "Earth";
      document.getElementById("w-temp").textContent = "--";
    }
  }
  fetchWeather();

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
    setTimeout(typeEffect, typeSpeed);
  }
  setTimeout(typeEffect, 1000);

  // --- MODAL & SETTINGS LOGIC ---
  const settingsModal = document.getElementById("settings-modal");
  const openSettingsBtn = document.getElementById("open-settings");
  const closeSettingsBtn = document.getElementById("close-settings");
  const saveSettingsBtn = document.getElementById("save-settings");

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
    document.getElementById("bg-upload-text").innerHTML =
      tempSettings.customBackground &&
      tempSettings.customBackground.startsWith("data:image")
        ? '<i class="ph ph-check"></i> Image Uploaded'
        : '<i class="ph ph-upload"></i> Or Upload from Disk';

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
      item.innerHTML = `
        <input type="text" class="settings-input" placeholder="Name" value="${sc.name}" data-idx="${index}" data-field="name" style="flex: 1;">
        <input type="text" class="settings-input" placeholder="URL" value="${sc.url}" data-idx="${index}" data-field="url" style="flex: 2;">
        <input type="text" class="settings-input" placeholder="Icon (ph-xxx)" value="${sc.icon}" data-idx="${index}" data-field="icon" style="flex: 1;">
        <button class="icon-btn del-shortcut-btn" data-idx="${index}" title="Remove"><i class="ph ph-trash"></i></button>
      `;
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
  });

  // Modal event listeners
  openSettingsBtn.addEventListener("click", () => {
    populateModal();
    settingsModal.classList.add("active");
  });

  const closeModal = () => settingsModal.classList.remove("active");
  closeSettingsBtn.addEventListener("click", closeModal);

  // Live Theme/Color preview in modal
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("pro-item") && (settings.unlockTier || 0) < 2) {
        // Flash the support button to indicate they need to click it
        const supportBtn = document.getElementById("btn-support");
        if (supportBtn) {
          supportBtn.style.transform = "scale(1.05)";
          supportBtn.style.boxShadow = "0 0 15px var(--primary-color)";
          setTimeout(() => {
            supportBtn.style.transform = "scale(1)";
            supportBtn.style.boxShadow = "none";
          }, 300);
        }
        return;
      }
      document
        .querySelectorAll(".theme-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.theme = btn.dataset.theme;
      document.body.className = `${tempSettings.theme} ${tempSettings.layout || "layout-classic"}`; // Live preview
    });
  });

  // Live Layout preview in modal
  document.querySelectorAll(".layout-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("pro-item") && (settings.unlockTier || 0) < 2) {
        const supportBtn = document.getElementById("btn-support");
        if (supportBtn) {
          supportBtn.style.transform = "scale(1.05)";
          supportBtn.style.boxShadow = "0 0 15px var(--primary-color)";
          setTimeout(() => {
            supportBtn.style.transform = "scale(1)";
            supportBtn.style.boxShadow = "none";
          }, 300);
        }
        return;
      }
      document
        .querySelectorAll(".layout-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.layout = btn.dataset.layout;
      document.body.className = `${tempSettings.theme} ${tempSettings.layout}`; // Live preview
    });
  });

  document.querySelectorAll(".color-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tier = settings.unlockTier || 0;
      if (btn.classList.contains("pro-item") && tier < 1) {
        const supportBtn = document.getElementById("btn-support");
        if (supportBtn) {
          supportBtn.style.transform = "scale(1.05)";
          supportBtn.style.boxShadow = "0 0 15px var(--primary-color)";
          setTimeout(() => {
            supportBtn.style.transform = "scale(1)";
            supportBtn.style.boxShadow = "none";
          }, 300);
        }
        return;
      }
      document
        .querySelectorAll(".color-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      tempSettings.color = btn.dataset.color;
      const lightColors = ["#10b981", "#eab308"];
      const textColor = lightColors.includes(tempSettings.color)
        ? "#1f2937"
        : "#ffffff";
      document.documentElement.style.setProperty(
        "--primary-text-color",
        textColor,
      );
      document.documentElement.style.setProperty(
        "--primary-color",
        tempSettings.color,
      ); // Live preview
    });
  });

  // Custom Background Event Listeners
  const settingBgUrlInput = document.getElementById("setting-bg-url");
  const settingBgUploadInput = document.getElementById("setting-bg-file");
  const bgUploadText = document.getElementById("bg-upload-text");
  const btnClearBg = document.getElementById("btn-bg-clear");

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
    bgUploadText.innerHTML = '<i class="ph ph-upload"></i> Or Upload from Disk';
  });

  // Save changes
  saveSettingsBtn.addEventListener("click", () => {
    // Read final input values and save to real settings object
    settings.theme = tempSettings.theme;
    settings.color = tempSettings.color;
    settings.searchEngine = document.getElementById(
      "setting-search-engine",
    ).value;
    settings.clockFormat = document.getElementById(
      "setting-clock-format",
    ).value;
    settings.colorScheme = document.getElementById(
      "setting-color-scheme",
    ).value;
    settings.waterRipples = document.getElementById(
      "setting-water-ripples",
    ).value;

    settings.username =
      document.getElementById("setting-username").value || settings.username;
    settings.avatarMain =
      document.getElementById("setting-avatar-main").value ||
      settings.avatarMain;
    settings.avatarMini =
      document.getElementById("setting-avatar-mini").value ||
      settings.avatarMini;

    settings.stat1Label =
      document.getElementById("setting-stat1-label").value ||
      settings.stat1Label;
    settings.stat1Value =
      parseInt(document.getElementById("setting-stat1-value").value) || 0;
    settings.stat2Label =
      document.getElementById("setting-stat2-label").value ||
      settings.stat2Label;
    settings.stat2Value =
      parseInt(document.getElementById("setting-stat2-value").value) || 0;

    settings.shortcuts = JSON.parse(JSON.stringify(tempSettings.shortcuts));
    settings.customBackground = tempSettings.customBackground;
    settings.layout = tempSettings.layout;

    // Save to LocalStorage
    localStorage.setItem("liquid-homie-settings", JSON.stringify(settings));

    // Remove old standalone keys if any
    localStorage.removeItem("liquid-homie-theme");
    localStorage.removeItem("liquid-homie-color");

    renderApp();
    closeModal();
  });

  // Initial render setup
  renderApp();
});
