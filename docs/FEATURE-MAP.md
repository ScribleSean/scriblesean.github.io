# Feature map

This table lists what a visitor can do and which test checks it. `npm test` runs in CI before every deploy, and `npm run test:built` checks the exported `out/` after the build. The `tests/*.browser.mjs` scripts need Playwright, which is not a project dependency, so nothing runs them.

| Feature | How a visitor reaches it | Checked by |
| --- | --- | --- |
| 3D desk: approach, rotate, zoom, back | `/`, click or drag the scene | `scene-state.test.ts` (camera states); `camera-motion.browser.mjs` (not run) |
| Melee video on the CRT, pause, reduced motion | `/`, plays on load; "Pause video" | `scene-state.test.ts` (when it plays); `video-autoplay.browser.mjs`, `video-fallback.browser.mjs` (reduced motion loads nothing from YouTube) (not run) |
| Video fallback notice and "Watch the original" link | `/` when YouTube won't play | `video-fallback.browser.mjs` (not run) |
| Enter the CRT desktop, contact shortcut | `/`, "Enter the CRT" or "Contact" | `scene-state.test.ts` |
| Reload after a failed desktop load | `/`, after a deploy replaced chunks | `desktop-load-recovery.browser.mjs` (not run) |
| Desktop windows: open, move, resize, minimize, maximize, close | dock inside the CRT | `window-manager.test.ts`; `desktop-usability.browser.mjs` (not run) |
| Desktop browser: address bar, portfolio inside, outside links | Chrome in the dock | `browser-navigation.test.ts` |
| Files: contributions and resume | Files in the dock | none |
| Messages: compose, edit, send, email fallback | Messages in the dock | `message-thread.test.ts`, `message-transport.test.ts` |
| Photos, Settings | dock | none |
| Slippi: back to the video | dock | `scene-state.test.ts` (restore-game) |
| Name and role line; Portfolio, Résumé and Contact links | `/`, top left and footer | `room-header.browser.mjs` (name clears the time button at 320–375 px) (not run) |
| Portfolio page | `/portfolio/` | none (built by `npm run build`) |
| Project pages, light and dark | `/projects/`, `/projects/<slug>/` | `featured-projects.test.ts` (content, images, links, privacy) |
| Just for fun: playful projects with a screenshot and a Play link | `/projects/`, `/portfolio/` under the featured cards | `fun-projects.test.ts` (one line, 16:9 JPEG, arackal.org link) |
| Keyboard focus on project cards | Tab through /projects/ or /portfolio/ | `card-focus.browser.mjs` (one ring, on the card) (not run) |
| Resume page and PDF | `/resume/`, Files | none |
| Share image, sitemap, robots | `/og.png`, `/sitemap.xml`, `/robots.txt` | `seo.test.ts` (sitemap); `built-site.check.ts` (one site across canonical, sitemap, robots) |
| Canonical URLs, link previews and structured data (WebSite, ProfilePage) | every page; `/`, `/portfolio/` | `seo.test.ts`; `built-site.check.ts` (every exported page has one valid preview: title, tags, images on the site and in `out/`; no phone numbers or local paths in `out/` text or PDFs) |
| Project source scrubbing | `npm run portfolio:gather` | `gather-scrub.test.ts`, `featured-projects.test.ts` |
| Phone layout | any page under 640 px | `screen-alignment.browser.mjs` (CRT only); `page-fit.browser.mjs` (top-bar links fit and show on /portfolio/, /projects/, /prototype/ at 320–600 px) (not run) |

## Human-owned

None yet.
