# Import the repository app
- [x] Inspect the repository app rather than the GitHub website.
- [x] Confirm permission to copy the app.
- [x] Preserve the existing app, catalog, artwork, routes, and music player.
- [x] Run source tests and check the preview for errors.
- [x] Verify desktop and phone browsing, search, and real audio playback.
- [x] Report any remaining verification or publishing steps.

Remaining external action: publish when ready; published-site verification requires a deployment.

# Music downloads
- [x] Add download icons to the shared player and song pages.
- [x] Verify real MP3 downloads, phone layout, and playback regression tests.

# Full-screen music player
- [x] Replace the crowded player with an artwork-led full-screen modal and caret minimisation.
- [x] Keep a compact player for browsing with uninterrupted playback and expandable controls.
- [x] Test collapse, playback, settings and downloads on desktop and phone.

# Theme and navigation controls
- [x] Add a light/dark theme toggle with a saved device preference.
- [x] Add a back-to-top button that appears after scrolling and avoids the player.
- [x] Add an accessible side navigation menu using the existing destinations.
- [x] Run targeted tests and verify desktop/phone interactions with playback.

# Shell bug fixes
- [x] Remove redundant search controls and keep one search form per page.
- [x] Apply the default theme on first visit, including when storage is unavailable.
- [x] Keep the side-menu trigger mobile-only and mark current navigation destinations.
- [x] Verify search, side-menu keyboard behavior, theme restoration, and scroll controls with real playback.

# Clear playback controls
- [x] Add visible player labels, a loop toggle, and playback speed selection.
- [x] Stop after each song by default and test loop and speed behavior.
- [x] Verify actual playback and player layout on desktop and phone.

# Repeat and volume adjustment
- [x] Rename the player’s Loop label to Repeat.
- [x] Default volume to 100% and apply an audible loudness taper.
- [x] Run player tests and verify real playback with volume changes on desktop and phone.

# Buffered playback and collapse label
- [x] Avoid loading flashes when resuming or seeking already-buffered audio.
- [x] Rename the collapse control to Hide Player and keep it readable on phones.
- [x] Run player regression tests and verify actual pause/resume and collapse behavior.

# Full homepage redesign
- [x] Build a richer homepage with quick picks, an editorial countdown, themed music shelves, and artist spotlights.
- [x] Add on-demand discovery batches from the existing catalog without loading its master index.
- [x] Verify mobile/desktop browsing, discovery, and real playback; run regression tests.

# Rich music pages and search readiness
- [x] Enrich song pages with listening actions, honest catalog details, related songs and structured music data.
- [x] Enrich artist pages with useful introduction, sharing and structured artist data.
- [x] Add About, Privacy, Terms and Copyright pages linked from the footer.
- [x] Add canonical page URLs and defer sitemap creation until a public URL exists.
- [x] Add focused tests and verify desktop/mobile navigation, sharing and uninterrupted playback.

# Hero play, animated logo, and easier song links
- [x] Hero play button switches to pause and back.
- [x] Logo bars animate only while music plays.
- [x] Bigger song and musician text; titles open song pages, names open musician pages.
- [x] Tapping a song thumbnail starts it and opens the full-screen player.
- [x] Verify on a phone-sized screen.
