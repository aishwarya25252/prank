/* ==========================================================================
   Cardiac Assess — Fake reCAPTCHA v2 behavior (PRANK)
   Looks real, but can NEVER be solved.
   No external APIs, no network requests. Placeholder art only.

   Six challenge modes are supported:
     - "traffic" (fallback): inline-SVG traffic-light grid (original prank)
     - "bus":      real photo grid, "select all buses" (unsolvable)
     - "dogs":     photo grid, "select all dogs" (unsolvable)
     - "hydrant":  photo grid, "select all fire hydrants" (unsolvable)
     - "scribble": distorted-text entry (unsolvable)
     - "audio":    "make these sounds" (unsolvable)
     - "maze":     procedural canvas maze (unsolvable)
   On load a random SEQUENCE of these types is generated (each type 1-2 times,
   shuffled) and each activation of the anchor advances to the next entry.
   A `?challenge=<mode>` URL query LOCKS that single mode for testing.
   ========================================================================== */
(function () {
  "use strict";

  // Placeholder palette used to build unsolvable "images" as inline SVG data URIs.
  var PALETTE = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#e67e22"];
  var TOTAL_TILES = 16; // 4x4 grid

  // --- Bus challenge image pools (relative to the site root / signup.html) ---
  var BUS_IMAGES = [
    "/images/captcha/bus/bus_1089d1a9e9.jpg",
    "/images/captcha/bus/bus_574c4f3478.jpg",
    "/images/captcha/bus/bus_756fdc684d.jpg",
    "/images/captcha/bus/bus_8f19f1a67c.jpg",
    "/images/captcha/bus/bus_989e9838ea.jpg",
    "/images/captcha/bus/bus_aac1e3069f.jpg",
    "/images/captcha/bus/bus_ae19e16f8b.jpg",
    "/images/captcha/bus/bus_bc0d089737.jpg",
    "/images/captcha/bus/bus_blue.jpg",
    "/images/captcha/bus/bus_daladala.jpg",
    "/images/captcha/bus/bus_double.jpg",
    "/images/captcha/bus/bus_e0c3a5eb57.jpg",
    "/images/captcha/bus/bus_fdbb0f81aa.jpg",
    "/images/captcha/bus/bus_green.jpg",
    "/images/captcha/bus/bus_london.jpg",
    "/images/captcha/bus/bus_metroline.jpg",
    "/images/captcha/bus/bus_mini.jpg",
    "/images/captcha/bus/bus_nyc.jpg",
    "/images/captcha/bus/bus_school.jpg",
    "/images/captcha/bus/bus_trolley.jpg",
    "/images/captcha/bus/bus_valley.jpg",
    "/images/captcha/bus/bus_vw.jpg"
  ];
  var ROAD_IMAGES = [
    "/images/captcha/road/road_04f6956904.jpg",
    "/images/captcha/road/road_1c3bc1211d.jpg",
    "/images/captcha/road/road_265a7231d5.jpg",
    "/images/captcha/road/road_27c6b82b48.jpg",
    "/images/captcha/road/road_309e823bbe.jpg",
    "/images/captcha/road/road_32be469f29.jpg",
    "/images/captcha/road/road_5852dab3c6.jpg",
    "/images/captcha/road/road_5f3638e85b.jpg",
    "/images/captcha/road/road_ambulance.jpg",
    "/images/captcha/road/road_bicycle.jpg",
    "/images/captcha/road/road_car_b.jpg",
    "/images/captcha/road/road_cc4f1e524e.jpg",
    "/images/captcha/road/road_crosswalk2.jpg",
    "/images/captcha/road/road_cyclist.jpg",
    "/images/captcha/road/road_ee842f04e2.jpg",
    "/images/captcha/road/road_f957078646.jpg",
    "/images/captcha/road/road_intersection.jpg",
    "/images/captcha/road/road_motorcycle.jpg",
    "/images/captcha/road/road_pickup.jpg",
    "/images/captcha/road/road_road_a.jpg",
    "/images/captcha/road/road_street.jpg",
    "/images/captcha/road/road_taxi.jpg",
    "/images/captcha/road/road_traffic_jam.jpg",
    "/images/captcha/road/road_traffic.jpg",
    "/images/captcha/road/road_truck.jpg"
  ];

  var HYDRANT_IMAGES = [
    "/images/captcha/hydrants/hyd_00c4b8d467.jpg",
    "/images/captcha/hydrants/hyd_17539559e9.jpg",
    "/images/captcha/hydrants/hyd_2593001c57.jpg",
    "/images/captcha/hydrants/hyd_321737ad2a.jpg",
    "/images/captcha/hydrants/hyd_431f40b8fa.jpg",
    "/images/captcha/hydrants/hyd_4a5957cb85.jpg",
    "/images/captcha/hydrants/hyd_5361a4b036.jpg",
    "/images/captcha/hydrants/hyd_58079f836b.jpg",
    "/images/captcha/hydrants/hyd_66b7d53805.jpg",
    "/images/captcha/hydrants/hyd_6c0d34c39b.jpg",
    "/images/captcha/hydrants/hyd_7050d208d8.jpg",
    "/images/captcha/hydrants/hyd_82524b886b.jpg",
    "/images/captcha/hydrants/hyd_c110dcdc87.jpg",
    "/images/captcha/hydrants/hyd_e1e8b98a5c.jpg"
  ];

  var DOG_TILES = [
    "/images/captcha/dogs/tiles/a_0_0.jpg",
    "/images/captcha/dogs/tiles/a_0_1.jpg",
    "/images/captcha/dogs/tiles/a_0_2.jpg",
    "/images/captcha/dogs/tiles/a_0_3.jpg",
    "/images/captcha/dogs/tiles/a_0_4.jpg",
    "/images/captcha/dogs/tiles/a_0_5.jpg",
    "/images/captcha/dogs/tiles/a_0_6.jpg",
    "/images/captcha/dogs/tiles/a_0_7.jpg",
    "/images/captcha/dogs/tiles/a_1_0.jpg",
    "/images/captcha/dogs/tiles/a_1_1.jpg",
    "/images/captcha/dogs/tiles/a_1_2.jpg",
    "/images/captcha/dogs/tiles/a_1_3.jpg",
    "/images/captcha/dogs/tiles/a_1_4.jpg",
    "/images/captcha/dogs/tiles/a_1_5.jpg",
    "/images/captcha/dogs/tiles/a_1_6.jpg",
    "/images/captcha/dogs/tiles/a_1_7.jpg",
    "/images/captcha/dogs/tiles/a_2_0.jpg",
    "/images/captcha/dogs/tiles/a_2_1.jpg",
    "/images/captcha/dogs/tiles/a_2_2.jpg",
    "/images/captcha/dogs/tiles/a_2_3.jpg",
    "/images/captcha/dogs/tiles/a_2_4.jpg",
    "/images/captcha/dogs/tiles/a_2_5.jpg",
    "/images/captcha/dogs/tiles/a_2_6.jpg",
    "/images/captcha/dogs/tiles/a_2_7.jpg",
    "/images/captcha/dogs/tiles/a_3_0.jpg",
    "/images/captcha/dogs/tiles/a_3_1.jpg",
    "/images/captcha/dogs/tiles/a_3_2.jpg",
    "/images/captcha/dogs/tiles/a_3_3.jpg",
    "/images/captcha/dogs/tiles/a_3_4.jpg",
    "/images/captcha/dogs/tiles/a_3_5.jpg",
    "/images/captcha/dogs/tiles/a_3_6.jpg",
    "/images/captcha/dogs/tiles/a_3_7.jpg",
    "/images/captcha/dogs/tiles/b_0_0.jpg",
    "/images/captcha/dogs/tiles/b_0_1.jpg",
    "/images/captcha/dogs/tiles/b_0_2.jpg",
    "/images/captcha/dogs/tiles/b_0_3.jpg",
    "/images/captcha/dogs/tiles/b_1_0.jpg",
    "/images/captcha/dogs/tiles/b_1_1.jpg",
    "/images/captcha/dogs/tiles/b_1_2.jpg",
    "/images/captcha/dogs/tiles/b_1_3.jpg",
    "/images/captcha/dogs/tiles/b_2_0.jpg",
    "/images/captcha/dogs/tiles/b_2_1.jpg",
    "/images/captcha/dogs/tiles/b_2_2.jpg",
    "/images/captcha/dogs/tiles/b_2_3.jpg",
    "/images/captcha/dogs/tiles/b_3_0.jpg",
    "/images/captcha/dogs/tiles/b_3_1.jpg",
    "/images/captcha/dogs/tiles/b_3_2.jpg",
    "/images/captcha/dogs/tiles/b_3_3.jpg"
  ];

  // --- Audio prank challenge ----------------------------------------------
  // Five "sounds" the user is asked to make. The order is shuffled each run and
  // the challenge always fails at a random step (3, 4 or 5), then restarts.
  var AUDIO_WORDS = ["ewwwww", "hooooooo", "hahahahaha", "hohuhohuhohu", "woooooo"];

  function svgDataUri(fill, label) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">' +
      '<rect width="120" height="120" fill="' + fill + '"/>' +
      '<circle cx="60" cy="60" r="34" fill="rgba(255,255,255,0.35)"/>' +
      '<text x="60" y="68" font-family="Arial, sans-serif" font-size="34" ' +
      'font-weight="bold" fill="#ffffff" text-anchor="middle">' + label + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function randomOf(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeTile(index) {
    var tile = document.createElement("div");
    tile.className = "challenge-tile";
    tile.setAttribute("role", "button");
    tile.setAttribute("tabindex", "0");
    tile.setAttribute("aria-pressed", "false");
    tile.setAttribute("aria-label", "Image " + (index + 1));
    return tile;
  }

  function makeImg(src) {
    var img = document.createElement("img");
    img.alt = "";
    img.src = src;
    img.draggable = false;
    return img;
  }

  // --- Original traffic-light (SVG) challenge ------------------------------
  function renderChallenge(grid) {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "";
    var labels = shuffle(PALETTE.slice());
    var frag = document.createDocumentFragment();

    for (let i = 0; i < TOTAL_TILES; i++) {
      const tile = makeTile(i);
      tile.appendChild(makeImg(svgDataUri(labels[i % labels.length], String(i + 1))));

      // Selection is purely cosmetic; it never leads to a pass.
      function toggleTile() {
        var selected = tile.classList.toggle("is-selected");
        tile.setAttribute("aria-pressed", selected ? "true" : "false");
      }
      tile.addEventListener("click", toggleTile);
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleTile();
        }
      });

      frag.appendChild(tile);
    }
    grid.appendChild(frag);
  }

  // --- Bus (photo) challenge ----------------------------------------------
  // Three solvable sets, then the troll: the 3rd solved set ends the challenge
  // with "session expired". A double-promote troll (once per set) makes the set
  // look solvable but then breaks it.
  function renderBusChallenge(grid) {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "";
    trollUsed = false;

    // Decide the initial layout: every tile starts as "road", then a few
    // random tiles are promoted to "bus" (3..6 buses).
    var types = [];
    for (var i = 0; i < TOTAL_TILES; i++) types.push("road");

    var busCount = 3 + Math.floor(Math.random() * 4); // 3..6 buses
    var order = shuffle(types.map(function (_, idx) { return idx; }));
    for (var b = 0; b < busCount; b++) types[order[b]] = "bus";

    var frag = document.createDocumentFragment();
    for (var t = 0; t < TOTAL_TILES; t++) {
      let type = types[t];
      let tile = makeTile(t);
      tile.setAttribute("data-type", type);
      tile.appendChild(makeImg(type === "bus" ? randomOf(BUS_IMAGES) : randomOf(ROAD_IMAGES)));

      tile.addEventListener("click", function () {
        onTileClick(tile, grid);
      });
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTileClick(tile, grid);
        }
      });

      frag.appendChild(tile);
    }
    grid.appendChild(frag);
  }

  // Clicking ANY tile (bus or road): it fades out, then is replaced with either
  // a random bus or a random road image (50/50). There is NO "keep >= 1 bus"
  // invariant. The only twist is the once-per-set double-promote troll: if the
  // user removes the LAST bus, two random road tiles are silently promoted to
  // buses, so the set keeps looking unsolvable.
  var FADE_MS = 200; // keep in sync with .is-fading animation in captcha.css

  // Once-per-set double-promote troll flag (module scope; reset on each render).
  var trollUsed = false;

  function onTileClick(tile, grid) {
    // Ignore repeat clicks while this tile is mid-fade.
    if (tile.classList.contains("is-fading")) return;

    // Capture pre-click state for the double-promote troll.
    var wasBus = tile.getAttribute("data-type") === "bus";
    var busBefore = grid.querySelectorAll('.challenge-tile[data-type="bus"]').length;

    // 1) Fade the tile out.
    tile.classList.add("is-fading");

    // 2) Once the fade completes, swap in the new image + type.
    window.setTimeout(function () {
      // The grid may have been rebuilt (refresh) or the modal closed while the
      // fade was running; if this tile is no longer in the document, bail out.
      if (!document.body.contains(tile)) return;

      tile.classList.remove("is-fading");

      var becameBus = Math.random() < 0.5;
      tile.querySelector("img").src = randomOf(becameBus ? BUS_IMAGES : ROAD_IMAGES);
      tile.setAttribute("data-type", becameBus ? "bus" : "road");

      // 3) Double-promote troll (once per set): if this click removed the last
      // bus, silently promote two road tiles back to buses.
      var busNow = grid.querySelectorAll('.challenge-tile[data-type="bus"]').length;
      if (wasBus && busBefore === 1 && busNow === 0 && !trollUsed) {
        var roadTiles = grid.querySelectorAll('.challenge-tile[data-type="road"]');
        if (roadTiles.length > 0) {
          if (roadTiles.length >= 2) {
            var order = shuffle(Array.prototype.slice.call(roadTiles));
            for (var p = 0; p < 2; p++) {
              var target = order[p];
              target.querySelector("img").src = randomOf(BUS_IMAGES);
              target.setAttribute("data-type", "bus");
            }
          } else {
            // Only one road tile left: promote that one.
            var only = roadTiles[0];
            only.querySelector("img").src = randomOf(BUS_IMAGES);
            only.setAttribute("data-type", "bus");
          }
          trollUsed = true;
        }
      }
    }, FADE_MS);
  }

  // --- Dogs (photo) challenge ---------------------------------------------
  // Always unsolvable. Renders a shuffled 4x4 grid of 16 random tiles from the
  // shared chihuahua/muffin tile pool. Tile clicks toggle selection (no
  // fade/replace), but verify ALWAYS fails.
  function renderDogsChallenge(grid) {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "";

    // Shuffle a copy of the tile pool, then take the first 16 for the grid.
    var tiles = shuffle(DOG_TILES.slice()).slice(0, TOTAL_TILES);

    var frag = document.createDocumentFragment();
    for (var t = 0; t < TOTAL_TILES; t++) {
      let tile = makeTile(t);
      tile.appendChild(makeImg(tiles[t]));

      function toggleTile() {
        var selected = tile.classList.toggle("is-selected");
        tile.setAttribute("aria-pressed", selected ? "true" : "false");
      }
      tile.addEventListener("click", toggleTile);
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleTile();
        }
      });

      frag.appendChild(tile);
    }
    grid.appendChild(frag);
  }

  // --- Hydrant (photo) challenge ------------------------------------------
  // Classic "select all images with fire hydrants", 5x5 grid. 5 solvable
  // rounds, then the troll: the 5th solved set ends the challenge with
  // "session timed out". Selection toggles (no fade/replace), like dogs.
  function renderHydrantChallenge(grid) {
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "repeat(5, 1fr)";

    // 25 tiles: seed 4..8 hydrants, the rest road filler.
    var hydrantCount = 4 + Math.floor(Math.random() * 5); // 4..8 hydrants
    var order = shuffle(
      Array.apply(null, { length: 25 }).map(function (_, idx) {
        return idx;
      })
    );
    var types = [];
    for (var i = 0; i < 25; i++) types.push("road");
    for (var h = 0; h < hydrantCount; h++) types[order[h]] = "hydrant";

    var frag = document.createDocumentFragment();
    for (var t = 0; t < 25; t++) {
      let type = types[t];
      let tile = makeTile(t);
      tile.setAttribute("data-type", type);
      tile.appendChild(
        makeImg(type === "hydrant" ? randomOf(HYDRANT_IMAGES) : randomOf(ROAD_IMAGES))
      );

      function toggleTile() {
        var selected = tile.classList.toggle("is-selected");
        tile.setAttribute("aria-pressed", selected ? "true" : "false");
      }
      tile.addEventListener("click", toggleTile);
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleTile();
        }
      });

      frag.appendChild(tile);
    }
    grid.appendChild(frag);
  }

  function shake(tile) {
    tile.classList.remove("is-shaking");
    // Force reflow so the animation can restart on rapid repeat clicks.
    void tile.offsetWidth;
    tile.classList.add("is-shaking");
    tile.addEventListener("animationend", function handler() {
      tile.classList.remove("is-shaking");
      tile.removeEventListener("animationend", handler);
    });
  }

  function setMessage(el, text) {
    if (!el) return;
    el.textContent = text || "";
    el.classList.remove("is-success");
  }

  // Set a status line + toggle the success (green) vs failure (red) styling.
  function setStatus(el, text, success) {
    if (!el) return;
    el.textContent = text || "";
    el.classList.toggle("is-success", !!success);
  }

  // --- Maze challenge (procedural, canvas) --------------------------------
  // A grid of COLS x ROWS cells, each with N/E/S/W wall flags. A perfect maze is
  // carved with randomized DFS (always solvable). Step 4 is deliberately made
  // UNSOLVABLE so the user can never finish, then times out and resets.
  var MAZE_COLS = 12;
  var MAZE_ROWS = 12;
  var MAZE_SIZE = 360; // canvas is 360x360
  var MAZE_CELL = MAZE_SIZE / MAZE_COLS; // 30px cells
  var MAZE_WALL = 3; // wall line width
  var MAZE_WALL_HALF = MAZE_WALL / 2;
  var MAZE_BALL_R = 7; // ball radius

  function mazeIndex(cols, c, r) {
    return r * cols + c;
  }

  // Generate a maze. When `unsolvable` is true, the goal is sealed so it can
  // never be reached (variant A: seal the goal cell; variant B: fence a 2x2
  // region containing the goal).
  function generateMaze(cols, rows, unsolvable, variant) {
    var cells = [];
    var r, c, d;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        cells.push({ n: true, e: true, s: true, w: true, visited: false });
      }
    }

    var dirs = [
      { dc: 0, dr: -1, wall: "n", opp: "s" },
      { dc: 1, dr: 0, wall: "e", opp: "w" },
      { dc: 0, dr: 1, wall: "s", opp: "n" },
      { dc: -1, dr: 0, wall: "w", opp: "e" }
    ];

    function carve(a, b, dir) {
      cells[mazeIndex(cols, a.c, a.r)][dir.wall] = false;
      cells[mazeIndex(cols, b.c, b.r)][dir.opp] = false;
    }

    // Randomized DFS -> perfect maze.
    var stack = [{ c: 0, r: 0 }];
    cells[0].visited = true;
    while (stack.length) {
      var cur = stack[stack.length - 1];
      var options = [];
      for (d = 0; d < dirs.length; d++) {
        var nc = cur.c + dirs[d].dc;
        var nr = cur.r + dirs[d].dr;
        if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
          if (!cells[mazeIndex(cols, nc, nr)].visited) {
            options.push({ c: nc, r: nr, dir: dirs[d] });
          }
        }
      }
      if (options.length) {
        var pick = options[Math.floor(Math.random() * options.length)];
        carve(cur, pick, pick.dir);
        cells[mazeIndex(cols, pick.c, pick.r)].visited = true;
        stack.push({ c: pick.c, r: pick.r });
      } else {
        stack.pop();
      }
    }

    if (unsolvable) {
      var gc = cols - 1;
      var gr = rows - 1;
      if (variant === "B") {
        // Fence off the 2x2 block that contains the goal.
        var blockC0 = cols - 2;
        var blockR0 = rows - 2;
        for (r = blockR0; r < rows; r++) {
          for (c = blockC0; c < cols; c++) {
            var cell = cells[mazeIndex(cols, c, r)];
            if (r === blockR0) {
              cell.n = true;
              cells[mazeIndex(cols, c, r - 1)].s = true;
            }
            if (r === rows - 1) cell.s = true;
            if (c === blockC0) {
              cell.w = true;
              cells[mazeIndex(cols, c - 1, r)].e = true;
            }
            if (c === cols - 1) cell.e = true;
          }
        }
        // Add one extra interior wall so the fenced region reads as natural.
        var inner = cells[mazeIndex(cols, blockC0, blockR0)];
        if (Math.random() < 0.5) {
          inner.e = true;
          cells[mazeIndex(cols, blockC0 + 1, blockR0)].w = true;
        } else {
          inner.s = true;
          cells[mazeIndex(cols, blockC0, blockR0 + 1)].n = true;
        }
      } else {
        // Variant A: seal the goal cell on all four sides.
        var goal = cells[mazeIndex(cols, gc, gr)];
        goal.n = goal.e = goal.s = goal.w = true;
        if (gc > 0) cells[mazeIndex(cols, gc - 1, gr)].e = true;
        if (gr > 0) cells[mazeIndex(cols, gc, gr - 1)].s = true;
      }
    }

    return cells;
  }

  // Convert a cell grid into wall line segments in canvas pixel space.
  function mazeSegments(cells, cols, rows, cell) {
    var segs = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var g = cells[mazeIndex(cols, c, r)];
        var x0 = c * cell;
        var y0 = r * cell;
        var x1 = x0 + cell;
        var y1 = y0 + cell;
        if (g.n) segs.push({ x1: x0, y1: y0, x2: x1, y2: y0 });
        if (g.w) segs.push({ x1: x0, y1: y0, x2: x0, y2: y1 });
        if (c === cols - 1 && g.e) segs.push({ x1: x1, y1: y0, x2: x1, y2: y1 });
        if (r === rows - 1 && g.s) segs.push({ x1: x0, y1: y1, x2: x1, y2: y1 });
      }
    }
    return segs;
  }

  // Shortest distance from a point to a line segment.
  function pointSegDist(px, py, s) {
    var dx = s.x2 - s.x1;
    var dy = s.y2 - s.y1;
    var len2 = dx * dx + dy * dy;
    var t = len2 ? ((px - s.x1) * dx + (py - s.y1) * dy) / len2 : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    var cx = s.x1 + t * dx;
    var cy = s.y1 + t * dy;
    var ex = px - cx;
    var ey = py - cy;
    return Math.sqrt(ex * ex + ey * ey);
  }

  function init() {
    var widget = document.getElementById("fake-recaptcha");
    if (!widget) return;

    // --- Random challenge SEQUENCE -----------------------------------------
    // On load we build a random sequence of captcha types. Each of the six
    // types appears once, with an optional second copy (so 1 or 2 times each),
    // then the whole list is shuffled. Every anchor activation advances through
    // this sequence (wrapping around when exhausted).
    var CAPTCHA_TYPES = ["bus", "dogs", "hydrant", "scribble", "audio", "maze"];
    var captchaSequence = [];
    for (var ci = 0; ci < CAPTCHA_TYPES.length; ci++) {
      captchaSequence.push(CAPTCHA_TYPES[ci]);
      if (Math.random() < 0.5) captchaSequence.push(CAPTCHA_TYPES[ci]); // optional repeat
    }
    shuffle(captchaSequence);
    var seqIndex = 0;
    // eslint-disable-next-line no-console
    console.log("[captcha] challenge sequence:", captchaSequence.slice());
    window.__captchaSequence = captchaSequence; // debug hook

    // Test override: ?challenge=<mode> LOCKS that single mode and disables the
    // sequence entirely (the same mode repeats on every activation).
    var lockedMode = new URLSearchParams(location.search).get("challenge") || null;

    // Mutable per-mode flags, recomputed from the active mode on every open.
    var isBus = false;
    var isDogs = false;
    var isAudio = false;
    var isMaze = false;
    var isHydrant = false;
    var isScribble = false;

    function applyMode(mode) {
      isBus = mode === "bus";
      isDogs = mode === "dogs";
      isHydrant = mode === "hydrant";
      isScribble = mode === "scribble";
      isAudio = mode === "audio";
      isMaze = mode === "maze";
    }

    // Scribble challenge state: the generated answer string (never actually used
    // to pass — every attempt fails and a fresh scribble is drawn each time).
    var scribbleAnswer = "";
    var SCRIBBLE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no O/0/I/1/l
    var SCRIBBLE_COLORS = ["#1a237e", "#b71c1c", "#1b5e20", "#4a148c", "#e65100", "#000000"];
    var SCRIBBLE_FONTS = [
      "bold 34px Arial",
      "bold 34px Georgia",
      "bold 34px 'Courier New'"
    ];

    // Audio challenge state: current step, shuffled word order, the random step
    // at which the run fails, the live microphone stream (if granted), plus the
    // WebAudio analyser and animation-frame id used by the live mic meter.
    var audioState = {
      step: 1,
      order: [],
      failStep: 3,
      stream: null,
      audioCtx: null,
      rafId: null
    };

    // Bus challenge set state.
    var busSet = 1;
    var BUS_SETS = 3;

    // Hydrant challenge round state.
    var hydrantRound = 1;
    var HYDRANT_ROUNDS = 5;

    var anchor = widget.querySelector(".recaptcha-anchor");
    var challenge = widget.querySelector(".recaptcha-challenge");
    var grid = widget.querySelector("#challenge-grid");
    var errorEl = widget.querySelector(".recaptcha-error");
    var messageEl = widget.querySelector(".challenge-message");
    var leadEl = widget.querySelector(".ct-lead");
    var wordEl = widget.querySelector(".ct-word");
    var subEl  = widget.querySelector(".ct-sub");
    var responseEl = document.getElementById("recaptcha-response");
    var verifyBtn = widget.querySelector(".challenge-verify");
    var cancelBtn = widget.querySelector(".challenge-cancel");

    // Update the blue header text (lead / big word / sub line) for each mode.
    function setHeader(lead, word, sub) {
      if (leadEl) leadEl.textContent = lead || "";
      if (wordEl) { wordEl.textContent = word || ""; wordEl.hidden = !word; }
      if (subEl) { subEl.textContent = sub || ""; subEl.hidden = !sub; }
    }

    // Fake "Processing..." loader shown before ANY verification result (success
    // or failure) in every mode. Swaps the message area for a spinner, disables
    // the relevant action button to block double-clicks, then runs `done`.
    function runProcessing(done, ms) {
      ms = ms || 1300;
      var btn = isAudio ? audioNextBtn : verifyBtn; // maze uses the standard verify button
      if (btn) btn.disabled = true;
      if (messageEl) {
        messageEl.classList.remove("is-success");
        messageEl.classList.add("is-processing");
        messageEl.innerHTML = '<span class="cap-spinner"></span> Processing...';
      }
      window.setTimeout(function () {
        if (btn) btn.disabled = false;
        if (messageEl) messageEl.classList.remove("is-processing");
        done();
      }, ms);
    }

    // --- Generic multi-step progress bar -----------------------------------
    // One bar shared by every multi-step mode (bus: 3, hydrant: 5, audio: 5,
    // maze: 5). Built once and inserted right before the challenge grid.
    // `updateProgress` rebuilds the segments for the ACTIVE mode each render.
    var progressBar = document.createElement("div");
    progressBar.className = "challenge-progress";
    progressBar.setAttribute("role", "progressbar");
    progressBar.setAttribute("aria-valuemin", "1");
    progressBar.setAttribute("aria-valuemax", "3");
    progressBar.setAttribute("aria-valuenow", "1");
    progressBar.style.display = "none";
    if (grid.parentNode) {
      grid.parentNode.insertBefore(progressBar, grid);
    }

    // Rebuild the bar to `total` segments, marking the first `current - 1` as
    // done and segment (current - 1) as current. Hidden when inactive or when
    // there is only a single step.
    function updateProgress(total, current, active) {
      if (!active || total <= 1) {
        progressBar.style.display = "none";
        return;
      }
      progressBar.innerHTML = "";
      progressBar.setAttribute("aria-valuemin", "1");
      progressBar.setAttribute("aria-valuemax", String(total));
      progressBar.setAttribute("aria-valuenow", String(current));
      var frag = document.createDocumentFragment();
      for (var i = 0; i < total; i++) {
        var s = document.createElement("span");
        s.className = "progress-seg";
        if (i < current - 1) s.classList.add("is-done");
        if (i === current - 1) s.classList.add("is-current");
        frag.appendChild(s);
      }
      progressBar.appendChild(frag);
      progressBar.style.display = "flex";
    }

    // --- Audio challenge panel --------------------------------------------
    // Built once and inserted right before the challenge grid. Visible only in
    // AUDIO mode; `drawGrid` toggles its display.
    var audioPanel = document.createElement("div");
    audioPanel.className = "challenge-audio-panel";
    audioPanel.innerHTML =
      '<div class="audio-step"></div>' +
      '<div class="audio-word"></div>' +
      '<div class="audio-hint">Make this sound into your microphone</div>' +
      '<div class="mic-meter" aria-hidden="true">' +
        '<span class="mic-bar"></span>'.repeat(16) +
      '</div>' +
      '<div class="mic-label">Mic level</div>' +
      '<button type="button" class="audio-next btn-audio">Next</button>' +
      '<div class="audio-dots"></div>';
    for (var ad = 0; ad < AUDIO_WORDS.length; ad++) {
      var dot = document.createElement("span");
      dot.className = "dot";
      audioPanel.querySelector(".audio-dots").appendChild(dot);
    }
    if (grid.parentNode) {
      grid.parentNode.insertBefore(audioPanel, grid);
    }

    var audioStepEl = audioPanel.querySelector(".audio-step");
    var audioWordEl = audioPanel.querySelector(".audio-word");
    var audioNextBtn = audioPanel.querySelector(".audio-next");
    var audioDots = audioPanel.querySelectorAll(".audio-dots .dot");
    var micMeterEl = audioPanel.querySelector(".mic-meter");
    var micBars = audioPanel.querySelectorAll(".mic-meter .mic-bar");

    // --- Maze challenge panel ---------------------------------------------
    // Built once and inserted right before the challenge grid. Visible only in
    // MAZE mode; `drawGrid` toggles its display.
    var mazePanel = document.createElement("div");
    mazePanel.className = "challenge-maze-panel";
    mazePanel.innerHTML =
      '<div class="maze-step">Maze 1 of 5</div>' +
      '<div class="maze-timer" hidden>Time left: 10s</div>' +
      '<canvas class="maze-canvas" width="360" height="360"></canvas>' +
      '<div class="maze-hint">Drag the ball to the green exit</div>';
    if (grid.parentNode) {
      grid.parentNode.insertBefore(mazePanel, grid);
    }

    var mazeCanvas = mazePanel.querySelector(".maze-canvas");
    var mazeStepEl = mazePanel.querySelector(".maze-step");
    var mazeTimerEl = mazePanel.querySelector(".maze-timer");

    // --- Scribble (distorted text) challenge panel ------------------------
    // Built once and inserted right before the challenge grid. Visible only in
    // SCRIBBLE mode; `drawGrid` toggles its display. The standard Verify button
    // stays visible and acts as "Verify" (every answer fails).
    var scribblePanel = document.createElement("div");
    scribblePanel.className = "challenge-scribble-panel";
    scribblePanel.innerHTML =
      '<canvas class="scribble-canvas" width="320" height="90"></canvas>' +
      '<input class="scribble-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type the text" aria-label="Type the distorted text" />' +
      '<div class="scribble-hint">Enter the characters shown above</div>';
    if (grid.parentNode) {
      grid.parentNode.insertBefore(scribblePanel, grid);
    }

    var scribbleCanvas = scribblePanel.querySelector(".scribble-canvas");
    var scribbleInput = scribblePanel.querySelector(".scribble-input");

    // Draw a fresh distorted-text captcha onto the canvas. The generated answer
    // is stored (for realism/refresh) but is never used to pass the challenge.
    function renderScribble(canvas) {
      if (!canvas) return;
      var ctx = canvas.getContext("2d");
      var W = canvas.width;
      var H = canvas.height;

      // Light background.
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f1f3f4";
      ctx.fillRect(0, 0, W, H);

      // Subtle noise: random light-gray specks/dots.
      for (var n = 0; n < 140; n++) {
        var gray = 180 + Math.floor(Math.random() * 60);
        ctx.fillStyle = "rgba(" + gray + "," + gray + "," + gray + ",0.5)";
        ctx.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
      }

      // Random alphanumeric answer (5..6 chars, ambiguous chars excluded).
      var len = 5 + Math.floor(Math.random() * 2);
      var answer = "";
      for (var a = 0; a < len; a++) {
        answer += SCRIBBLE_CHARS.charAt(
          Math.floor(Math.random() * SCRIBBLE_CHARS.length)
        );
      }
      scribbleAnswer = answer;

      // Draw each character with heavy per-character distortion.
      var spacing = (W - 30) / len;
      for (var i = 0; i < len; i++) {
        var ch = answer.charAt(i);
        var font = randomOf(SCRIBBLE_FONTS);
        var color = randomOf(SCRIBBLE_COLORS);
        var rot = (Math.random() * 1.1) - 0.55; // -0.55..0.55 rad
        var x = 18 + i * spacing + (Math.random() * 10 - 5);
        var y = H / 2 + (Math.random() * 26 - 13);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      }

      // Overlay 4..6 wavy bezier strokes across the whole canvas.
      var lineCount = 4 + Math.floor(Math.random() * 3);
      for (var l = 0; l < lineCount; l++) {
        ctx.save();
        ctx.strokeStyle = "rgba(40,40,40," + (0.18 + Math.random() * 0.25) + ")";
        ctx.lineWidth = 1 + Math.random() * 1.8;
        ctx.beginPath();
        var sy = Math.random() * H;
        ctx.moveTo(-5, sy);
        var x1 = W * (0.2 + Math.random() * 0.2);
        var y1 = Math.random() * H;
        var x2 = W * (0.5 + Math.random() * 0.2);
        var y2 = Math.random() * H;
        ctx.bezierCurveTo(x1, y1, x2, y2, W + 5, Math.random() * H);
        ctx.stroke();
        ctx.restore();
      }

      // 6..10 short random strike lines to mimic scribble noise.
      var strikes = 6 + Math.floor(Math.random() * 5);
      for (var s = 0; s < strikes; s++) {
        ctx.save();
        ctx.strokeStyle = "rgba(30,30,30," + (0.2 + Math.random() * 0.3) + ")";
        ctx.lineWidth = 1 + Math.random() * 1.2;
        var sx = Math.random() * W;
        var sy2 = Math.random() * H;
        var ang = Math.random() * Math.PI;
        var slen = 8 + Math.random() * 26;
        ctx.beginPath();
        ctx.moveTo(sx, sy2);
        ctx.lineTo(sx + Math.cos(ang) * slen, sy2 + Math.sin(ang) * slen);
        ctx.stroke();
        ctx.restore();
      }

      // Guarantee one character is effectively illegible: pick a random char
      // index and scribble a dense chaotic mass over its bounding box.
      var badIdx = Math.floor(Math.random() * len);
      var badX = 18 + badIdx * spacing;
      var bw = spacing * 1.05;
      var bh = H * 0.82;

      // Optional semi-opaque dark blob behind the scribble mass.
      if (Math.random() < 0.6) {
        ctx.save();
        ctx.fillStyle = "rgba(25,25,25,0.35)";
        ctx.beginPath();
        ctx.ellipse(
          badX, H / 2,
          bw * (0.45 + Math.random() * 0.2),
          bh * (0.4 + Math.random() * 0.2),
          Math.random() * Math.PI, 0, Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      // 20..30 small overlapping strokes/loops within the char's box.
      var scribbles = 20 + Math.floor(Math.random() * 11);
      for (var sc = 0; sc < scribbles; sc++) {
        ctx.save();
        var shade = 15 + Math.floor(Math.random() * 40);
        ctx.strokeStyle = "rgba(" + shade + "," + shade + "," + shade + "," +
          (0.5 + Math.random() * 0.45) + ")";
        ctx.lineWidth = 1 + Math.random() * 2.5;
        var cx = badX + (Math.random() - 0.5) * bw;
        var cy = H / 2 + (Math.random() - 0.5) * bh;
        var r = 3 + Math.random() * 10;
        ctx.beginPath();
        if (Math.random() < 0.5) {
          // Loop / ellipse.
          ctx.ellipse(cx, cy, r, r * (0.5 + Math.random()), Math.random() * Math.PI, 0, Math.PI * 2);
        } else {
          // Zig-zag short stroke.
          ctx.moveTo(cx - r, cy - r * 0.5);
          ctx.lineTo(cx + r * 0.3, cy + r * 0.6);
          ctx.lineTo(cx - r * 0.4, cy - r * 0.2);
          ctx.lineTo(cx + r, cy + r * 0.4);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // Reset the scribble challenge: new drawing + empty input + cleared message.
    function resetScribble() {
      renderScribble(scribbleCanvas);
      if (scribbleInput) scribbleInput.value = "";
    }

    // Enter in the scribble input triggers the same verify flow as the button.
    scribbleInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!verifyBtn.disabled) verifyBtn.click();
      }
    });

    // Maze runtime state (module-local to this widget instance).
    var mazeStep = 1;
    // True once the ball has reached the green exit on the current maze. The
    // user must then click Verify to advance (never auto-advances).
    var mazeReached = false;
    var mazeState = {
      cells: null,
      segments: [],
      ball: { x: 0, y: 0 },
      dragging: false,
      timer: null
    };

    function mazeStartCenter() {
      return { x: 0.5 * MAZE_CELL, y: 0.5 * MAZE_CELL };
    }

    function mazeGoalCenter() {
      return {
        x: (MAZE_COLS - 0.5) * MAZE_CELL,
        y: (MAZE_ROWS - 0.5) * MAZE_CELL
      };
    }

    function drawBall(ctx) {
      ctx.beginPath();
      ctx.arc(mazeState.ball.x, mazeState.ball.y, MAZE_BALL_R, 0, Math.PI * 2);
      ctx.fillStyle = "#e53935";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#b71c1c";
      ctx.stroke();
    }

    function drawMaze() {
      if (!mazeCanvas) return;
      var ctx = mazeCanvas.getContext("2d");
      var W = mazeCanvas.width;
      var H = mazeCanvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      // Goal cell highlight (green).
      var gx = (MAZE_COLS - 1) * MAZE_CELL;
      var gy = (MAZE_ROWS - 1) * MAZE_CELL;
      ctx.fillStyle = "rgba(76, 175, 80, 0.35)";
      ctx.fillRect(gx, gy, MAZE_CELL, MAZE_CELL);
      ctx.strokeStyle = "#2e7d32";
      ctx.lineWidth = 2;
      ctx.strokeRect(gx + 1, gy + 1, MAZE_CELL - 2, MAZE_CELL - 2);

      // Walls.
      ctx.strokeStyle = "#37474f";
      ctx.lineWidth = MAZE_WALL;
      ctx.lineCap = "square";
      for (var i = 0; i < mazeState.segments.length; i++) {
        var s = mazeState.segments[i];
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }

      // Start dot (blue).
      var st = mazeStartCenter();
      ctx.fillStyle = "#1e88e5";
      ctx.beginPath();
      ctx.arc(st.x, st.y, 5, 0, Math.PI * 2);
      ctx.fill();

      // Ball.
      drawBall(ctx);
    }

    // True if a circle of the ball's radius at (x, y) would hit a wall or leave
    // the canvas.
    function mazeCollides(x, y) {
      var clearance = MAZE_BALL_R + MAZE_WALL_HALF;
      if (x < MAZE_BALL_R || x > mazeCanvas.width - MAZE_BALL_R) return true;
      if (y < MAZE_BALL_R || y > mazeCanvas.height - MAZE_BALL_R) return true;
      for (var i = 0; i < mazeState.segments.length; i++) {
        if (pointSegDist(x, y, mazeState.segments[i]) < clearance) return true;
      }
      return false;
    }

    // Move the ball toward (tx, ty) in small steps, sliding along walls.
    function mazeTryMove(tx, ty) {
      var bx = mazeState.ball.x;
      var by = mazeState.ball.y;
      var dx = tx - bx;
      var dy = ty - by;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.001) return;

      var stepLen = 3;
      var n = Math.max(1, Math.ceil(dist / stepLen));
      var sx = dx / n;
      var sy = dy / n;
      var x = bx;
      var y = by;
      for (var i = 0; i < n; i++) {
        var cx = x + sx;
        var cy = y + sy;
        if (!mazeCollides(cx, cy)) {
          x = cx;
          y = cy;
          continue;
        }
        if (!mazeCollides(x + sx, y)) {
          x += sx;
          continue;
        }
        if (!mazeCollides(x, y + sy)) {
          y += sy;
          continue;
        }
        break;
      }
      mazeState.ball.x = x;
      mazeState.ball.y = y;
    }

    function clearMazeTimer() {
      if (mazeState.timer) {
        window.clearInterval(mazeState.timer);
        mazeState.timer = null;
      }
      if (mazeTimerEl) mazeTimerEl.hidden = true;
    }

    // 10-second countdown shown on maze 4. On timeout the run resets to maze 1.
    function startMazeTimer() {
      clearMazeTimer();
      var remaining = 10;
      if (mazeTimerEl) {
        mazeTimerEl.hidden = false;
        mazeTimerEl.textContent = "Time left: " + remaining + "s";
      }
      mazeState.timer = window.setInterval(function () {
        remaining--;
        if (remaining <= 0) {
          clearMazeTimer();
          mazeState.dragging = false;
          runProcessing(function () {
            setStatus(messageEl, "Timed out! Solve faster.", false);
            mazeStep = 1;
            mazeReached = false;
            renderMaze(1);
          });
          return;
        }
        if (mazeTimerEl) mazeTimerEl.textContent = "Time left: " + remaining + "s";
      }, 1000);
    }

    // Generate + draw a fresh maze for the given step (1..4).
    function renderMaze(step) {
      mazeStep = step;
      mazeReached = false; // fresh maze: the ball has not reached the exit yet
      var unsolvable = step === 4;
      var variant = Math.random() < 0.5 ? "A" : "B";
      mazeState.cells = generateMaze(MAZE_COLS, MAZE_ROWS, unsolvable, variant);
      mazeState.segments = mazeSegments(
        mazeState.cells,
        MAZE_COLS,
        MAZE_ROWS,
        MAZE_CELL
      );
      var st = mazeStartCenter();
      mazeState.ball.x = st.x;
      mazeState.ball.y = st.y;
      mazeState.dragging = false;
      if (mazeStepEl) mazeStepEl.textContent = "Maze " + step + " of 5";
      drawMaze();
      updateProgress(5, mazeStep, isMaze);
      if (step === 4) {
        startMazeTimer();
      } else {
        clearMazeTimer();
      }
    }

    // Called when the ball reaches the goal cell. No longer auto-advances: it
    // just records that the exit was reached and asks the user to click Verify.
    // Continued dragging stays allowed (the guard only prevents repeat hints).
    function onMazeGoal() {
      if (mazeReached) return;
      mazeReached = true;
      setStatus(messageEl, "Reached the exit! Click Verify to continue.", true);
    }

    function mazePointerPos(e) {
      var rect = mazeCanvas.getBoundingClientRect();
      var sx = rect.width ? mazeCanvas.width / rect.width : 1;
      var sy = rect.height ? mazeCanvas.height / rect.height : 1;
      return {
        x: (e.clientX - rect.left) * sx,
        y: (e.clientY - rect.top) * sy
      };
    }

    function mazePointerMove(e) {
      if (!isMaze || !mazeState.dragging) return;
      var p = mazePointerPos(e);
      mazeTryMove(p.x, p.y);
      drawMaze();
      var gc = mazeGoalCenter();
      var dx = mazeState.ball.x - gc.x;
      var dy = mazeState.ball.y - gc.y;
      if (Math.sqrt(dx * dx + dy * dy) < MAZE_BALL_R + MAZE_CELL * 0.35) {
        onMazeGoal();
      }
    }

    mazeCanvas.addEventListener("pointerdown", function (e) {
      if (!isMaze) return;
      mazeState.dragging = true;
      try {
        mazeCanvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* ignore */
      }
      mazePointerMove(e);
      e.preventDefault();
    });
    mazeCanvas.addEventListener("pointermove", mazePointerMove);
    mazeCanvas.addEventListener("pointerup", function () {
      mazeState.dragging = false;
    });
    mazeCanvas.addEventListener("pointercancel", function () {
      mazeState.dragging = false;
    });

    // Start (or restart) a fresh audio run: reshuffle the words, reset to step
    // 1 and pick a new random failure step among 3, 4 or 5.
    function initAudioRun() {
      audioState.order = shuffle(AUDIO_WORDS.slice());
      audioState.step = 1;
      audioState.failStep = 3 + Math.floor(Math.random() * 3);
      renderAudioStep();
    }

    function renderAudioStep() {
      if (audioStepEl) {
        audioStepEl.textContent =
          "Sound " + audioState.step + " of " + AUDIO_WORDS.length;
      }
      if (audioWordEl) {
        audioWordEl.textContent = audioState.order[audioState.step - 1] || "";
      }
      for (var d = 0; d < audioDots.length; d++) {
        audioDots[d].classList.toggle("is-on", d < audioState.step);
      }
    }

    // Clear the live mic meter: cancel the animation frame and reset all bars.
    function stopMicMeter() {
      if (audioState.rafId !== null) {
        window.cancelAnimationFrame(audioState.rafId);
        audioState.rafId = null;
      }
      for (var b = 0; b < micBars.length; b++) {
        micBars[b].classList.remove("is-on");
      }
    }

    // Tear down the WebAudio context (analyser graph) if one exists.
    function closeAudioCtx() {
      if (audioState.audioCtx) {
        try {
          if (audioState.audioCtx.close) audioState.audioCtx.close();
        } catch (e) {
          /* ignore */
        }
        audioState.audioCtx = null;
      }
    }

    // Start a requestAnimationFrame loop that lights up mic bars based on the
    // live RMS amplitude (0..1) read from the analyser.
    function startMicMeter(stream) {
      stopMicMeter();
      closeAudioCtx();
      if (micMeterEl) micMeterEl.style.display = "";
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return; // No WebAudio: leave the meter empty/static.
      try {
        var audioCtx = new AudioCtx();
        audioState.audioCtx = audioCtx;
        var src = audioCtx.createMediaStreamSource(stream);
        var analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        var data = new Uint8Array(analyser.fftSize);
        function frame() {
          analyser.getByteTimeDomainData(data);
          var sum = 0;
          for (var i = 0; i < data.length; i++) {
            var v = (data[i] - 128) / 128; // center 128 -> -1..1
            sum += v * v;
          }
          var rms = Math.sqrt(sum / data.length); // 0..1
          var litCount = Math.round(Math.min(1, rms * 6) * micBars.length);
          for (var b = 0; b < micBars.length; b++) {
            micBars[b].classList.toggle("is-on", b < litCount);
          }
          audioState.rafId = window.requestAnimationFrame(frame);
        }
        audioState.rafId = window.requestAnimationFrame(frame);
      } catch (e) {
        closeAudioCtx();
      }
    }

    // Stop the microphone stream (if any), the meter animation, and the audio
    // context, releasing everything so nothing leaks between modes.
    function stopMic() {
      stopMicMeter();
      closeAudioCtx();
      if (audioState.stream) {
        try {
          audioState.stream.getTracks().forEach(function (track) {
            track.stop();
          });
        } catch (e) {
          /* ignore */
        }
        audioState.stream = null;
      }
    }

    // Request microphone access for the audio challenge. The prank runs either
    // way: if permission is granted we keep the stream, otherwise we continue.
    function requestMic() {
      try {
        if (
          navigator.mediaDevices &&
          navigator.mediaDevices.getUserMedia
        ) {
          navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then(function (stream) {
              // If the modal was closed before the prompt resolved, release it.
              if (challenge.hidden || !isAudio) {
                stream.getTracks().forEach(function (track) {
                  track.stop();
                });
                return;
              }
              audioState.stream = stream;
              startMicMeter(stream);
              setStatus(
                messageEl,
                "Microphone ready. Make each sound clearly.",
                true
              );
            })
            .catch(function () {
              stopMicMeter();
              if (micMeterEl) micMeterEl.style.display = "none";
              setStatus(
                messageEl,
                "Microphone unavailable — pretend to make the sounds.",
                false
              );
            });
        } else {
          stopMicMeter();
          if (micMeterEl) micMeterEl.style.display = "none";
          setStatus(
            messageEl,
            "Microphone unavailable — pretend to make the sounds.",
            false
          );
        }
      } catch (e) {
        stopMicMeter();
        if (micMeterEl) micMeterEl.style.display = "none";
        setStatus(
          messageEl,
          "Microphone unavailable — pretend to make the sounds.",
          false
        );
      }
    }

    // "Next" button: EVERY click shows the fake "Processing..." loader first,
    // then either advances to the next sound or fails-and-restarts at the random
    // failure step. The mic meter keeps animating throughout (untouched here).
    audioNextBtn.addEventListener("click", function () {
      if (audioNextBtn.disabled) return; // guard against rapid double-clicks
      runProcessing(function () {
        if (challenge.hidden) return;
        if (audioState.step === audioState.failStep) {
          // Random failure at step 3/4/5: fail, then restart the run.
          setStatus(messageEl, "Verification failed. Please try again.", false);
          if (responseEl) responseEl.value = "";
          initAudioRun();
          updateProgress(5, audioState.step, isAudio);
          return;
        }
        // Successful sound: advance to the next step.
        audioState.step++;
        renderAudioStep();
        updateProgress(5, audioState.step, isAudio);
        setStatus(messageEl, "Good. Next sound.", true);
      }, 1300);
    });

    // Set the header text (via the blue header helper) for each mode.
    // This is done per-render in drawGrid(); nothing to do here.

    // Backdrop element (appended to <body>) that covers the viewport behind
    // the modal challenge. Created once and toggled via inline display so the
    // CSS `display: none` base rule never fights the JS state.
    var backdrop = document.querySelector(".recaptcha-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "recaptcha-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      document.body.appendChild(backdrop);
    }
    backdrop.style.display = "none";

    function drawGrid() {
      if (isMaze) {
        // Maze mode: hide the image grid, show the maze panel + standard Verify.
        setHeader("Solve the maze", "", "Drag the ball to the green exit.");
        grid.style.display = "none";
        grid.style.gridTemplateColumns = "";
        verifyBtn.style.display = "";
        audioPanel.classList.remove("is-active");
        progressBar.style.display = "none";
        scribblePanel.classList.remove("is-active");
        mazePanel.classList.add("is-active");
        renderMaze(1); // resets mazeReached and refreshes the progress bar
        return;
      }
      // Any non-maze mode must never leave the maze panel visible.
      mazePanel.classList.remove("is-active");
      if (isAudio) {
        // Audio mode: hide the image grid + Verify, show the audio panel.
        setHeader("Speak the sounds shown", "", "Make each sound into your microphone.");
        grid.style.display = "none";
        grid.style.gridTemplateColumns = "";
        verifyBtn.style.display = "none";
        audioPanel.classList.add("is-active");
        scribblePanel.classList.remove("is-active");
        renderAudioStep();
      } else if (isScribble) {
        // Scribble mode: hide the image grid, show the scribble panel, and KEEP
        // the standard Verify button visible (it acts as "Verify").
        setHeader("Enter the characters you see", "", "Type the distorted text exactly.");
        grid.style.display = "none";
        grid.style.gridTemplateColumns = "";
        verifyBtn.style.display = "";
        audioPanel.classList.remove("is-active");
        scribblePanel.classList.add("is-active");
      } else {
        grid.style.display = "";
        verifyBtn.style.display = "";
        audioPanel.classList.remove("is-active");
        scribblePanel.classList.remove("is-active");
        if (isDogs) {
          setHeader("Select all images with a", "dog", "Click verify once they are all selected.");
          renderDogsChallenge(grid);
        } else if (isHydrant) {
          setHeader("Select all images with a", "fire hydrant", "Select all fire hydrants, then verify.");
          renderHydrantChallenge(grid);
        } else if (isBus) {
          setHeader("Select all images with a", "bus", "Click verify once there are none left.");
          renderBusChallenge(grid);
        } else {
          setHeader("Select all images with", "traffic lights", "Select all matching images, then verify.");
          renderChallenge(grid);
        }
      }
      // Refresh the generic progress bar for the ACTIVE multi-step mode.
      if (isBus) {
        updateProgress(3, busSet, isBus);
      } else if (isHydrant) {
        updateProgress(5, hydrantRound, isHydrant);
      } else if (isAudio) {
        updateProgress(5, audioState.step, isAudio);
      } else {
        // traffic / dogs / scribble: single-step, bar stays hidden.
        updateProgress(1, 1, false);
      }
    }

    function showChallenge() {
      challenge.hidden = false;
      setMessage(messageEl, "");
      if (isAudio) initAudioRun();
      if (isScribble) resetScribble();
      drawGrid();
      if (isAudio) requestMic();
      backdrop.style.display = "block";
      document.body.style.overflow = "hidden";
    }

    function hideChallenge() {
      challenge.hidden = true;
      setMessage(messageEl, "");
      stopMic();
      if (isHydrant) {
        hydrantRound = 1;
      }
      if (isMaze) {
        // Clear the maze timer + drag state and reset to maze 1.
        clearMazeTimer();
        mazeState.dragging = false;
        mazeStep = 1;
        mazeReached = false;
      }
      if (isScribble && scribbleInput) {
        // Clear the typed answer when the modal closes.
        scribbleInput.value = "";
      }
      // Clear any inline 5-column override from hydrant mode.
      grid.style.gridTemplateColumns = "";
      backdrop.style.display = "none";
      document.body.style.overflow = "";
    }

    function setChecked(checked) {
      anchor.setAttribute("aria-checked", checked ? "true" : "false");
    }

    // Show or hide the widget's inline error line (the <p class="recaptcha-error">
    // starts with the `hidden` attribute, so toggling `hidden` controls visibility).
    function showFormError(text) {
      if (!errorEl) return;
      errorEl.textContent = text || "";
      errorEl.hidden = !text;
    }

    // Close the modal: uncheck, restore scroll, focus the anchor.
    function closeChallenge() {
      setChecked(false);
      hideChallenge();
      showFormError("");
      if (responseEl) responseEl.value = "";
      busSet = 1; // reset bus challenge set on cancel/backdrop
      hydrantRound = 1; // reset hydrant challenge round on cancel/backdrop
      anchor.focus();
    }

    // Clicking the anchor NEVER auto-checks it. It only opens the
    // (unsolvable) modal challenge; the checkbox stays unchecked. Each
    // activation advances to the NEXT challenge in the random sequence (or
    // repeats the locked mode when ?challenge= is set).
    function onAnchorActivate() {
      // If a challenge is somehow still open (e.g. rapid re-activation), run
      // the normal close cleanup first so per-mode state resets correctly.
      if (!challenge.hidden) hideChallenge();

      var mode;
      if (lockedMode) {
        mode = lockedMode; // locked: same mode every time
      } else {
        mode = captchaSequence[seqIndex % captchaSequence.length];
        seqIndex++;
      }
      applyMode(mode);

      setChecked(false);
      showFormError("");
      if (responseEl) responseEl.value = "";
      showChallenge();
    }

    anchor.addEventListener("click", onAnchorActivate);
    anchor.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onAnchorActivate();
      }
    });

    // Verify: behaviour depends on the challenge mode.
    //   bus     -> ALWAYS fails ("Verification failed. Please try again.")
    //   traffic -> one of three random outcomes (fail / expired / fake pass)
    verifyBtn.addEventListener("click", function () {
      if (isAudio) {
        // Audio mode uses its own controls; the standard verify is hidden.
        return;
      }

      if (isMaze) {
        // Maze mode: Verify is required after reaching the green exit. It never
        // sets a token or checks the box — the run can only ever advance.
        runProcessing(function () {
          if (challenge.hidden) return;
          if (!mazeReached) {
            // Not at the exit yet: fail but keep the same maze so the user can
            // keep dragging.
            setStatus(messageEl, "Verification failed. Please try again.", false);
          } else if (mazeStep < 4) {
            var solved = mazeStep;
            mazeStep++;
            mazeReached = false;
            renderMaze(mazeStep); // resets mazeReached + refreshes the bar
            setStatus(messageEl, "Maze " + solved + " of 5 solved.", true);
          } else if (mazeStep === 4) {
            // Maze 4 is deliberately unsolvable; reaching the exit here should
            // never happen, so fail and keep the timer running.
            setStatus(messageEl, "Verification failed. Please try again.", false);
          } else {
            // mazeStep >= 5 (defensive): reset back to maze 1.
            mazeStep = 1;
            mazeReached = false;
            renderMaze(1);
            setStatus(messageEl, "Verification failed. Please try again.", false);
          }
          if (responseEl) responseEl.value = "";
        }, 1300);
        return;
      }

      if (isScribble) {
        // Scribble mode: EVERY answer is wrong. Show the processing spinner,
        // then fail, draw a NEW scribble and clear the input. Never passes.
        runProcessing(function () {
          if (challenge.hidden) return;
          setStatus(messageEl, "Verification failed. Please try again.", false);
          if (responseEl) responseEl.value = "";
          resetScribble();
        }, 1300);
        return;
      }

      if (isHydrant) {
        // Capture selection state at click time: correct iff every hydrant tile
        // is selected AND no road tile is selected.
        var hydrantTiles = grid.querySelectorAll(
          '.challenge-tile[data-type="hydrant"]'
        );
        var selectedTiles = grid.querySelectorAll(".challenge-tile.is-selected");
        var correct =
          selectedTiles.length === hydrantTiles.length &&
          Array.prototype.every.call(selectedTiles, function (t) {
            return t.getAttribute("data-type") === "hydrant";
          });

        runProcessing(function () {
          if (challenge.hidden) return;
          if (correct) {
            if (hydrantRound < HYDRANT_ROUNDS) {
              hydrantRound++;
              renderHydrantChallenge(grid);
              updateProgress(5, hydrantRound, isHydrant);
              setStatus(
                messageEl,
                "Round " +
                  (hydrantRound - 1) +
                  " of " +
                  HYDRANT_ROUNDS +
                  " passed. Next set.",
                true
              );
            } else {
              // 5th set solved -> "session timed out", no token, reset to round 1.
              setStatus(
                messageEl,
                "Verification failed due to session timed out.",
                false
              );
              hydrantRound = 1;
              renderHydrantChallenge(grid);
              updateProgress(5, hydrantRound, isHydrant);
            }
          } else {
            // Incorrect: keep the same grid so the user can retry.
            setStatus(
              messageEl,
              "Verification failed. Please try again.",
              false
            );
          }
          if (responseEl) responseEl.value = "";
        });
        return;
      }

      if (isDogs) {
        // The dogs challenge can never be passed: fail, then reshuffle the grid
        // (fresh images) while keeping the red failure message visible.
        runProcessing(function () {
          if (challenge.hidden) return;
          setStatus(messageEl, "Verification failed. Please try again.", false);
          if (responseEl) responseEl.value = "";
          renderDogsChallenge(grid);
        });
        return;
      }

      if (isBus) {
        // Count buses on the current set (captured at click time).
        var busCount =
          grid.querySelectorAll('.challenge-tile[data-type="bus"]').length;

        if (busCount === 0) {
          // Current set solved.
          if (busSet < BUS_SETS) {
            runProcessing(function () {
              if (challenge.hidden) return;
              busSet++;
              renderBusChallenge(grid);
              updateProgress(3, busSet, isBus);
              setStatus(
                messageEl,
                "Success! Set " +
                  (busSet - 1) +
                  " of " +
                  BUS_SETS +
                  " solved. Select all images with buses.",
                true
              );
              if (responseEl) responseEl.value = "";
            });
          } else {
            // Third set solved -> "session expired", no token, hide modal.
            var msg = "Verification failed due to session expired.";
            runProcessing(function () {
              if (challenge.hidden) return;
              if (responseEl) responseEl.value = "";
              setChecked(false);
              hideChallenge();
              setStatus(messageEl, msg, false);
              showFormError(msg);
              busSet = 1;
              updateProgress(3, busSet, isBus);
            });
          }
          return;
        }

        // Buses remain -> fail.
        runProcessing(function () {
          if (challenge.hidden) return;
          setStatus(
            messageEl,
            "Verification failed. Please try again.",
            false
          );
          if (responseEl) responseEl.value = "";
        });
        return;
      }

      // Traffic: decide the outcome now, reveal it after the processing delay.
      var outcome = Math.floor(Math.random() * 3); // 0, 1, or 2
      runProcessing(function () {
        if (challenge.hidden) return;
        if (outcome === 0) {
          // (a) Fail
          setStatus(messageEl, "Verification failed. Please try again.", false);
          if (responseEl) responseEl.value = "";
        } else if (outcome === 1) {
          // (b) Expired
          setStatus(
            messageEl,
            "Verification expired. Please try again.",
            false
          );
          if (responseEl) responseEl.value = "";
        } else {
          // (c) Fake success — the user believes they passed.
          setChecked(true);
          if (responseEl) {
            responseEl.value =
              "fake-token-" +
              Date.now().toString(36) +
              "-" +
              Math.random().toString(36).slice(2, 10);
          }
          hideChallenge();
          setMessage(messageEl, "");
          showFormError("");
        }
      });
    });

    // Cancel: close modal, uncheck, restore scroll, focus anchor.
    cancelBtn.addEventListener("click", closeChallenge);

    // Clicking the backdrop: same as Cancel.
    backdrop.addEventListener("click", closeChallenge);

    // --- Form submit interception (the ultimate prank) --------------------
    // If a (fake) recaptcha-response token is present, block the normal
    // submit and reload the page instead — the user thinks they solved it,
    // but the page just refreshes. If there is no token, block the submit
    // and ask them to complete the verification.
    var form = widget.closest("form") || document.querySelector(".signup-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        if (responseEl && responseEl.value) {
          e.preventDefault();
          location.reload();
        } else {
          e.preventDefault();
          showFormError("Please complete the verification.");
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();