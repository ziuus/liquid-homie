# Liquid Homie architecture

Reviewed at [`20a01a3`](https://github.com/ziuus/liquid-homie/tree/20a01a3ec3a3ef9cc6db32335350a3161b667ced).
Liquid Homie is a Manifest V3 new-tab page. Its visible dashboard and ordinary settings render locally; optional weather has its own separate consent boundary.

![Liquid Homie local dashboard, transactional ordinary settings, and consent-gated weather](architecture.svg)

| Component | Responsibility and boundary |
| --- | --- |
| [Manifest](../manifest.json), [page](../index.html), [styles](../style.css) | New-tab local markup, themes and visible widgets. Bundled [fonts and icons](../vendor/) and [animation runtime](../vendor/README.md), default avatars, [particles](../particles.js) and [water effects](../water.js) are local assets. |
| [Dashboard and settings](../script.js) | Load defaults and current settings from local storage; legacy values are fallbacks only when a modern field is absent. Render clock, theme, shortcuts, profile and other widgets. |
| Ordinary settings save | Keep a draft apart from committed settings. Persist the new record before updating committed memory. On write failure retain the prior settings and show retry/discard feedback; obsolete-key cleanup is best effort after a successful write. This boundary does not certify other writes, support, unlock or payment functionality. |
| Optional weather | Separate versioned explicit consent, off by default. Firefox also checks optional native data permissions; denial or revocation keeps weather off. When enabled, the location estimate provider receives the connection IP, then the forecast provider receives inferred coordinates and the connection IP. Results stay in memory, not in saved settings. |

Disabling weather aborts the current request and clears displayed location. Consent is checked around asynchronous requests; a cross-tab opt-out or detected native revocation stops them. If saved consent cannot be cleared, the current tab stops and reports that failure rather than claiming an enduring opt-out.

Searches, opening shortcuts and user-selected remote image URLs are separate network actions, not part of the default local assets or weather consent. The declared weather host access is not itself a consent decision.

## Evidence and remaining acceptance

[Local startup](https://github.com/ziuus/liquid-homie/pull/1), [default asset and weather consent](https://github.com/ziuus/liquid-homie/pull/2), and [ordinary settings recovery](https://github.com/ziuus/liquid-homie/pull/4) were checked in the existing synthetic fixture suite ([tests](../tests/startup.test.mjs)). The latest settings gate passed 12/12 tests with real markup/script in Happy-DOM, including fictional storage-write rejection, retry/discard/reload, and legacy fallback. No real weather request or browser profile was used.

Actual extension installation, native permission prompts, WebGL/animation appearance, accessibility with real assistive technology, browser compatibility and store review are separate acceptance gates. This is a description of reviewed development source, not a live release or a store availability statement.
