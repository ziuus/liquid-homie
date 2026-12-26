# 🌊 Liquid Homie

> **High-End Glassmorphic Dashboard — Elevate your browser workspace with aesthetic, fluid motion and premium glass textures.**

Liquid Homie is a world-class browser extension designed for aesthetic-focused engineers and creators. It transforms your "New Tab" page into a cinematic, glassmorphic dashboard featuring fluid water distortion effects, kinetic particles, and a weightless, premium UI.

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

All executable frontend JavaScript is shipped locally, including the pinned GSAP bundle, to comply with Manifest V3 extension-page script restrictions. Internet access may still be needed for weather, fonts, and remote images; this is not a fully offline extension.

For a synthetic startup/settings regression: `npm ci --ignore-scripts && npm test`. No browser installation or network weather request is needed for the test.

---
*Liquid Homie: Workspace Fluidity, Redefined.*
