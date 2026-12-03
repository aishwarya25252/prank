# Cardiac Health Prank Website Plan

## Goal
Build a static fake website "Cardiac Health" with:
- Home page
- About page
- Sign up page (with fake unsolvable reCAPTCHA — captcha types TBD by user)

## Structure
```
/cardiac-health/
  index.html        (home)
  about.html        (about)
  signup.html       (sign up + fake reCAPTCHA placeholder)
  css/
    style.css       (shared styles)
  js/
    main.js         (shared behavior)
  assets/           (images/icons)
```

## Pages
1. **index.html** — Cardiac Health landing: hero, services, footer, nav to about & signup
2. **about.html** — About us: mission, team, contact, nav
3. **signup.html** — Sign up form: name, email, password, fake reCAPTCHA (unsolvable, to be specified)

## Fake reCAPTCHA
- Must visually mimic Google reCAPTCHA v2 "I'm not a robot" checkbox
- None of the challenges can ever be solved (prank)
- Specific challenge types to be decided by user in next step

## Status
- [x] plan.md created
- [x] index.html + css/style.css + js/main.js (CoderA done, validated)
- [x] about.html created + CSS reconciled (CoderA done, validated)
- [x] signup.html + css/captcha.css + js/captcha.js (CoderB done, validated, unsolvable captcha)
- [x] reCAPTCHA logo fixed — dark theme matching reference image (checkbox left, text middle, official reCAPTCHA logo SVG on right)
- [x] Site served at http://127.0.0.1:8000 — all pages verified in terminal browser
- [x] Challenge opens as modal overlay: backdrop covers page, challenge centered fixed, Cancel/backdrop click closes it
- [x] Fake-success-then-reload prank: Verify randomly fails/expires/fakes-success (green tick); Create Account reloads page on fake success
- [x] 12 bus images + 17 road images downloaded to images/captcha/
- [x] Bus click logic: fade + replace, always ≥1 bus (live-tested)
- [x] Image audit: removed broken HTML file + bad images (cat, sunset, beach, writing/sign, studio car, mattress, lighthouse) and a bus that was wrongly in road pool; re-downloaded proper road images (14 clean road/traffic photos)
- [x] All tiles (bus + road) clickable: fade + replace with random bus-or-road, always ≥1 bus
- [x] Image audit + expansion: downloaded via Wikimedia API, visually verified & removed off-topic images. Final pools: 22 bus + 25 road clean images
- [x] 4×4 grid (16 tiles) + expanded pools; initial 2–5 buses; live-verified: 16 tiles/4 cols, all images load, clicks fade+replace, invariant holds (screenshot confirmed)
- [x] Dog (chihuahua vs cupcake) image pools downloaded & verified: 20 dogs + 18 cupcakes
- [x] Switched to chihuahua-vs-muffin meme set: 18 chihuahua + 19 muffin images (category-sourced, visually verified) — IMAGES REMAIN ON DISK, user will source/finalize dog+muffin images himself later
- [x] Bus challenge v2: 3 solvable sets, double-promote troll, progress bar (neutral/green, red only for fail/expired) — live-verified all 3 sets + expired
- [x] Sliced user's chihuahua/muffin collage sheets into 48 individual tiles (images/captcha/dogs/tiles/)
- [x] Dog challenge: uses 48-tile pool, 4×4 random, "select the dogs", always fails AND reshuffles on fail (live-verified)
- [x] AUDIO prank challenge (?challenge=audio): mic permission, 5 sound prompts, random fail at step 3/4/5 then restart from 1 with reshuffle (live-verified fail@3 and fail@5, restart works)
- [x] MAZE challenge (?challenge=maze): canvas drag-ball, mazes 1-3 solvable/complex, maze 4 unsolvable (2+ variants) with 10s timer → "Timed out! Solve faster." → reset to maze 1, never reach 5 (live-verified render)
- [x] Fake "Processing..." spinner (~1.3s) before every verification result (fail AND success) in all modes, buttons disabled during processing (live-verified)
- [x] Downloaded & verified 14 fire hydrant images; road pool (25) reused as non-hydrant filler
- [x] HYDRANT challenge (?challenge=hydrant): 5×5 grid, 5 solvable rounds, after 5th → "Verification failed due to session timed out." (live-verified all 5 rounds + wrong-selection fail)
- [x] SCRIBBLE challenge (?challenge=scribble): distorted canvas text, always wrong, new scribble on each attempt (live-verified)
- [x] Layout restyle: blue top header (lead + big word + subtext), removed Refresh/Audio buttons, keep Verify+Cancel — live-verified all modes
- [x] Scribble: messier distortion + one mostly-illegible scribbled-out character — live-verified
- [x] Random captcha sequence on page load + advance on each click, 1-2x each type, ?challenge override locks (CoderB done, jsdom 22/22 + code tests pass)
- [x] Verified 9 good site photos kept (doctor, 3 hospital, 3 nurse, 2 medical/stethoscope); removed diagrams/scans
- [x] Rich content + rebrand Cardiac Assess + mobile-friendly across index/about/signup + css/style.css — live-verified home/signup
- [~] Maze: keep Verify visible; reaching green zone sets a "Reached the exit! Click Verify" hint (no auto-advance); Verify advances maze 1-3; step4 unsolvable + 10s timer (CoderB done)
- [~] Generic step-progress bar for ALL multi-step modes (bus 3, hydrant 5, audio 5, maze 5) with completed + current segment (CoderB done)
- [~] Audio challenge: live mic-activity meter (16 bars) so user sees mic working; AudioContext/Analyser + cleanup (CoderB done)
- [x] Audit: every verification result (all modes) routed through the fake Processing loader
- [x] Audio: every Next click (success advance OR fail) now shows the Processing loader, double-click guarded (CoderB done, node check passes)
- [~] npm/Vite setup: package.json (dev/build/preview), vite.config.js multi-page, images → public/images with /images absolute paths, module scripts, npm install + build + preview verification (CoderA in progress)
- [x] Signup overflow fixed (fluid minmax cols + 860px stack) and duplicate heading removed — live-verified at 748px (scrollW 733 &lt;= 748)
- [x] Git: committed everything (Cardiac Assess + Vite) and pushed to origin/main (be02ef9)
- [x] Mobile header: single row logo left + hamburger right, Get Started hidden, 40px hamburger icon — live-verified at 360px (dropdown stacks, no overflow)
- [x] Header redesign v2: 60px bar, collapse at 960px, animated X hamburger, dropdown; desktop inline nav + CTA — verified 360/768/1024
- [x] Cloudflare build fix: removed dangling absolute symlink from public/images (was breaking vite copy on CI) — fresh-clone npm ci + build passes
- [x] Removed duplicate Sign Up entry in mobile menu (single link) + fixed 320px footer overflow (minmax(0,1fr), min-width:0, wrap)
- [x] Maze: removed "Reached the exit! Click Verify" status text; Verify still required
- [x] Header text: logo 1.7rem/1.5rem, nav links 1.05rem blue/600, mobile 1.1rem — live-verified desktop + 360px menu