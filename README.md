# 🌊 Liquid Homie

> **High-End Glassmorphic Dashboard — Elevate your browser workspace with aesthetic, fluid motion and premium glass textures.**

Liquid Homie is a world-class browser extension designed for aesthetic-focused engineers and creators. It transforms your "New Tab" page into a cinematic, glassmorphic dashboard featuring fluid water distortion effects, kinetic particles, and a weightless, premium UI.

See the [architecture diagram](docs/architecture.md) for the local rendering, ordinary settings recovery and optional weather data boundaries.

## ⚡ Core Features

- **Liquid Motion Physics**: Advanced SVG filters and GSAP animations create real-time water ripple and distortion effects.
- **Cinematic Staging**: Layered glassmorphism with deep blur and ultra-thin borders following the **Antigravity Master UI** standard.
- **Atmospheric Backgrounds**: Custom particle engines and gradient mesh textures for an immersive workspace experience.
- **Aesthetic Productivity**: Minimalist widgets for time, focus, and essential links, designed to reduce cognitive load.

## 🛠 Tech Stack

- **Framework**: Pure HTML/JS + GSAP
- **Visuals**: SVG Filters, Particles.js, Three.js
- **Typography**: Outfit + Space Grotesk
- **Icons**: Phosphor Icons

## 🚀 Installation

1. **Firefox 140+**: Clone this repository, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `manifest.json`. Temporary add-ons must be reloaded after restarting Firefox.
2. **Chrome/Brave**: Enable Developer mode on `chrome://extensions` (or `brave://extensions`) and load the cloned project folder as an unpacked extension.

All executable frontend JavaScript is shipped locally, including the pinned GSAP bundle, to comply with Manifest V3 extension-page script restrictions. Default fonts, icons and avatars are bundled locally. Weather is off by default, including for existing profiles without a saved explicit weather choice. No default weather, font, icon or avatar network request is made. Search, opening shortcuts and explicit custom remote images can still contact their chosen destinations.

### Optional weather privacy
Open Settings → General → Local weather; the disclosure explains that ipapi.co estimates city from your connection IP and Open-Meteo receives the resulting coordinates for weather. Both receive the connection IP. Enable weather explicitly; the saved opt-in applies to new tabs and can be disabled immediately from the same control (in-flight requests are aborted and location cleared). Location and forecast data are not stored by Liquid Homie. Legacy users start off unless they explicitly opt in using this new control. Firefox 140+ also asks for optional native location and identifying-data permissions; a denial or revocation keeps weather off. Chrome/Brave use the in-app consent. The extension declares the weather hosts so requests can work after opt-in; host access alone is not consent.

Remote custom image URLs, search and shortcuts are separate user-directed network actions. Actual browser permission prompts and extension-store privacy disclosures still need manual review before a release.

For a synthetic startup/settings regression: `npm ci --ignore-scripts && npm test`. No browser installation or network weather request is needed for the test.

---
*Liquid Homie: Workspace Fluidity, Redefined.*
