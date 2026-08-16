/**
 * Premium cinematic click interaction for a tsParticles v4 field.
 *
 * Invisible energy shockwave — particles themselves are disturbed.
 * No CSS ripples, no expanding rings, no overlay geometry.
 *
 * ---------------------------------------------------------------------------
 * WEBFLOW INSTALL
 * ---------------------------------------------------------------------------
 * 1. Hero section: position: relative. Place an empty embed / div with
 *    id="tsparticles" as the background layer (full size of the hero).
 * 2. Site Settings → Custom Code → Footer Code (before </body>), paste:
 *
 *    <script src="https://cdn.jsdelivr.net/npm/@tsparticles/engine@4/tsparticles.engine.min.js"></script>
 *    <script src="https://cdn.jsdelivr.net/npm/@tsparticles/slim@4/tsparticles.slim.bundle.min.js"></script>
 *    <script>  ... this entire file ...  </script>
 *
 *    The two CDN tags are optional if this script can reach jsDelivr — it
 *    will inject them automatically when window.tsParticles is missing.
 *
 * 3. If you already initialize tsParticles yourself, keep that instance.
 *    This script will adopt it and only add the shockwave (set
 *    adoptExisting: true, which is the default).
 *
 * ---------------------------------------------------------------------------
 * TUNABLE VARIABLES  (all live in ENERGY below)
 * ---------------------------------------------------------------------------
 * waveStrength     Peak radial force at the wave front.
 *                  0.25 whisper · 0.7 default · >1.2 starts to feel explosive.
 *
 * waveSpeed        How fast the invisible front travels, in canvas px / second.
 *                  Higher = the constellation “ignites” farther, sooner.
 *
 * waveRadius       Maximum reach. 0 = auto (~70% of the canvas diagonal).
 *                  Particles beyond this fade out with a soft logistic falloff
 *                  — there is no hard circular edge.
 *
 * waveWidth        Thickness / softness of the front, in px.
 *                  Wider = more gradual, more organic. Narrow = crisper pulse.
 *
 * decay            Extra-velocity damping per frame at 60fps (0.80–0.96).
 *                  Closer to 1.0 = the shove lingers (more fluid).
 *                  Closer to 0.80 = particles settle back to drift faster.
 *
 * displacement     How far particles are allowed to travel from the push.
 *                  Think of it as the amplitude of the field, in px-ish units.
 *
 * duration         Lifetime of one click, in seconds (~1.0–2.0).
 *                  Controls how long force, brightness, size, and color last.
 *
 * glowIntensity    0–1. How hard brightness / purple-white shift / size punch.
 * sizeBoost        Extra radius as a fraction of the rest size (0.7 = +70%).
 */
(function () {
  "use strict";

  if (window.__energyShockwaveInit) return;
  window.__energyShockwaveInit = true;

  /* ========================================================================
   *  FINE-TUNE HERE
   * ======================================================================== */
  var ENERGY = {
    /* ----- selectors ------------------------------------------------------ */
    containerId: "tsparticles",
    heroSelector: "#hero, .hero, [data-particle-hero], #tsparticles",

    /* Adopt a tsParticles instance that already exists on the page. */
    adoptExisting: true,
    /* If none exists, create the premium constellation field. */
    initIfMissing: true,
    /* Inject the small layout CSS (#tsparticles fills its parent, no pointer hijack). */
    injectCss: true,
    /* false = contained in the hero; true = viewport background. */
    fullScreen: false,

    /* ----- wave physics --------------------------------------------------- */
    waveStrength: 0.7,
    waveSpeed: 640,
    waveRadius: 0,
    waveWidth: 118,
    decay: 0.91,
    displacement: 16,
    duration: 1.55,
    /* Tiny starting radius so the click feels immediate without a blast. */
    waveSeed: 14,
    /* Very slight tangential drift so the pulse is not a perfect radial shove. */
    swirl: 0.1,

    /* ----- energy / glow -------------------------------------------------- */
    glowIntensity: 0.72,
    sizeBoost: 0.7,
    /* Mix toward this HSL as energy rises (bright purple / white). */
    energyHue: 278,
    energySaturation: 28,
    energyLightness: 93,
    /* Resting constellation color (only used when this script inits the field). */
    restHue: 258,
    restSaturation: 72,
    restLightness: 64,

    /* ----- field look (initIfMissing only) -------------------------------- */
    particleCount: 78,
    mobileParticleCount: 34,
    linkDistance: 128,
    linkOpacity: 0.18,
    moveSpeed: 0.38,
    background: "#07060d",

    /* ----- environment ---------------------------------------------------- */
    mobileMaxWidth: 768,
    respectReducedMotion: true,
    /* Disable the click wave on coarse pointers (phones / tablets). */
    disableClickOnMobile: true,
  };

  window.ENERGY_SHOCKWAVE = ENERGY;

  /* ========================================================================
   *  ENGINE BOOTSTRAP
   * ======================================================================== */
  var CDN_ENGINE =
    "https://cdn.jsdelivr.net/npm/@tsparticles/engine@4/tsparticles.engine.min.js";
  var CDN_SLIM =
    "https://cdn.jsdelivr.net/npm/@tsparticles/slim@4/tsparticles.slim.bundle.min.js";

  var waves = [];
  var particleState = new WeakMap();
  var rafId = 0;
  var lastTs = 0;
  var container = null;
  var reducedMotion = false;
  var isMobile = false;
  var clickEnabled = true;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute("data-loaded") === "true" || window.tsParticles) {
          resolve();
          return;
        }
        existing.addEventListener("load", function () {
          resolve();
        });
        existing.addEventListener("error", reject);
        return;
      }
      var el = document.createElement("script");
      el.src = src;
      el.async = false;
      el.onload = function () {
        el.setAttribute("data-loaded", "true");
        resolve();
      };
      el.onerror = reject;
      document.head.appendChild(el);
    });
  }

  async function ensureEngine() {
    if (!window.tsParticles) {
      await loadScript(CDN_ENGINE);
      await loadScript(CDN_SLIM);
    }
    var engine = window.tsParticles;
    if (!engine) {
      throw new Error("[energy-shockwave] tsParticles failed to load.");
    }
    var loader =
      window.loadSlim || window.loadFull || window.loadAll || window.loadBasic;
    if (typeof loader === "function" && !engine.__energyBundleLoaded) {
      await loader(engine);
      engine.__energyBundleLoaded = true;
    }
    return engine;
  }

  function injectCss() {
    if (!ENERGY.injectCss || document.getElementById("energy-shockwave-css")) return;
    var style = document.createElement("style");
    style.id = "energy-shockwave-css";
    style.textContent =
      "#hero,.hero,[data-particle-hero]{position:relative;}" +
      "#" +
      ENERGY.containerId +
      "{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;}" +
      "#" +
      ENERGY.containerId +
      " canvas{pointer-events:none;display:block;}";
    document.head.appendChild(style);
  }

  function mediaFlags() {
    isMobile = window.matchMedia("(max-width: " + ENERGY.mobileMaxWidth + "px)").matches;
    reducedMotion =
      ENERGY.respectReducedMotion &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clickEnabled = !reducedMotion && !(ENERGY.disableClickOnMobile && isMobile);
  }

  function fieldOptions() {
    var count = isMobile ? ENERGY.mobileParticleCount : ENERGY.particleCount;
    var speed = reducedMotion ? 0 : ENERGY.moveSpeed;
    var links = !isMobile;

    return {
      fullScreen: { enable: ENERGY.fullScreen, zIndex: 0 },
      fpsLimit: isMobile ? 45 : 60,
      detectRetina: true,
      background: { color: { value: "transparent" } },
      pauseOnBlur: true,
      pauseOnOutsideViewport: true,
      particles: {
        number: {
          value: count,
          density: { enable: true, width: 1280, height: 800 },
        },
        color: {
          value: ["#a78bfa", "#818cf8", "#67e8f9"],
        },
        paint: {
          color: {
            value: ["#a78bfa", "#818cf8", "#67e8f9"],
          },
          fill: {
            enable: true,
            opacity: { min: 0.38, max: 0.82 },
          },
        },
        opacity: {
          value: { min: 0.28, max: 0.72 },
          animation: { enable: !reducedMotion, speed: 0.35, sync: false },
        },
        size: {
          value: { min: 1.05, max: 2.35 },
          animation: { enable: false },
        },
        links: {
          enable: links,
          distance: ENERGY.linkDistance,
          color: "#8b7cf7",
          opacity: ENERGY.linkOpacity,
          width: 0.7,
        },
        move: {
          enable: speed > 0,
          speed: speed,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "out" },
          attract: { enable: false },
        },
        shadow: {
          enable: !isMobile && !reducedMotion,
          blur: 4,
          color: { value: "#c4b5fd" },
          offset: { x: 0, y: 0 },
        },
      },
      interactivity: {
        detectsOn: "window",
        events: {
          onHover: { enable: false },
          onClick: { enable: false },
          resize: { enable: true },
        },
      },
    };
  }

  function getCanvasEl(cont) {
    var canvas = cont && cont.canvas;
    if (!canvas) return null;
    return canvas.domElement || canvas.element || canvas.el || null;
  }

  function findContainer(engine, id) {
    var i;
    var c;
    var el;
    var parent;
    var items = engine.items;

    function matches(cont) {
      if (!cont) return false;
      el = getCanvasEl(cont);
      parent = el && el.parentElement;
      return (parent && parent.id === id) || (el && el.id === id);
    }

    if (items && typeof items.length === "number") {
      for (i = 0; i < items.length; i++) {
        if (matches(items[i])) return items[i];
      }
    }
    if (typeof engine.domItem === "function") {
      for (i = 0; i < 8; i++) {
        try {
          c = engine.domItem(i);
        } catch (err) {
          c = null;
        }
        if (matches(c)) return c;
      }
    }
    if (typeof engine.item === "function") {
      try {
        c = engine.item(0);
        if (c) return c;
      } catch (err) {
        /* ignore */
      }
    }
    return null;
  }

  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  async function loadParticles(engine) {
    var existing = null;
    var attempt;

    if (ENERGY.adoptExisting) {
      for (attempt = 0; attempt < 4; attempt++) {
        existing = findContainer(engine, ENERGY.containerId);
        if (existing) return existing;
        await delay(50);
      }
    }

    if (!ENERGY.initIfMissing) return null;

    var host = document.getElementById(ENERGY.containerId);
    if (!host) {
      host = document.createElement("div");
      host.id = ENERGY.containerId;
      var hero = document.querySelector(ENERGY.heroSelector);
      (hero || document.body).insertBefore(host, (hero || document.body).firstChild);
    }

    var options = fieldOptions();
    var loaded;

    try {
      loaded = await engine.load({ id: ENERGY.containerId, options: options, element: host });
    } catch (err) {
      loaded = await engine.load(ENERGY.containerId, options);
    }

    return loaded || findContainer(engine, ENERGY.containerId);
  }

  /* ========================================================================
   *  PARTICLE ACCESS / VISUALS
   * ======================================================================== */
  function eachParticle(cont, fn) {
    var pm = cont && cont.particles;
    if (!pm) return;
    var i;
    var p;
    var n;

    if (typeof pm.get === "function" && typeof pm.count === "number") {
      n = pm.count;
      for (i = 0; i < n; i++) {
        p = pm.get(i);
        if (p && !p.destroyed && !p.spawning) fn(p);
      }
      return;
    }
    if (typeof pm.filter === "function") {
      pm.filter(function () {
        return true;
      }).forEach(fn);
      return;
    }
    if (Array.isArray(pm.array)) {
      for (i = 0; i < pm.array.length; i++) {
        p = pm.array[i];
        if (p && !p.destroyed) fn(p);
      }
    }
  }

  function readHsl(p) {
    var c = typeof p.getFillColor === "function" ? p.getFillColor() : null;
    if (c && typeof c.h === "number") return { h: c.h, s: c.s, l: c.l };
    c = p.fillColor;
    if (c && c.h && typeof c.h.value === "number") {
      return { h: c.h.value, s: c.s.value, l: c.l.value };
    }
    return {
      h: ENERGY.restHue,
      s: ENERGY.restSaturation,
      l: ENERGY.restLightness,
    };
  }

  function readOpacity(p) {
    if (typeof p.getOpacity === "function") {
      var o = p.getOpacity();
      if (typeof o === "number") return o;
      if (o && typeof o.fillOpacity === "number") return o.fillOpacity;
      if (o && typeof o.opacity === "number") return o.opacity;
      if (o && typeof o.value === "number") return o.value;
    }
    if (p.opacity && typeof p.opacity.value === "number") return p.opacity.value;
    return 0.55;
  }

  function readRadius(p) {
    if (typeof p.getRadius === "function") return p.getRadius();
    if (p.size && typeof p.size.value === "number") return p.size.value;
    return 1.6;
  }

  function restOf(p) {
    var s = particleState.get(p);
    if (s && s.pid === p.id) return s;
    var hsl = readHsl(p);
    s = {
      pid: p.id,
      extraVx: 0,
      extraVy: 0,
      energy: 0,
      h: hsl.h,
      s: hsl.s,
      l: hsl.l,
      radius: readRadius(p),
      opacity: readOpacity(p),
      modifier: null,
    };
    particleState.set(p, s);
    return s;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function applyVisual(p, s, energy) {
    var t = Math.max(0, Math.min(1, energy));
    var radius = s.radius * (1 + ENERGY.sizeBoost * t);
    var opacity = Math.min(1, s.opacity + ENERGY.glowIntensity * 0.38 * t);
    var h = lerp(s.h, ENERGY.energyHue, ENERGY.glowIntensity * 0.55 * t);
    var sat = lerp(s.s, ENERGY.energySaturation, ENERGY.glowIntensity * t);
    var lit = lerp(s.l, ENERGY.energyLightness, ENERGY.glowIntensity * t);

    if (p.fillColor && p.fillColor.h && typeof p.fillColor.h.value === "number") {
      p.fillColor.h.value = h;
      p.fillColor.s.value = sat;
      p.fillColor.l.value = lit;
    }
    if (p.size && typeof p.size.value === "number") p.size.value = radius;

    if (typeof p.addModifier === "function") {
      if (!s.modifier) {
        s.modifier = {
          id: "energy-shockwave",
          enabled: true,
          priority: 80,
          fillColor: { h: h, s: sat, l: lit },
          radius: radius,
          opacity: opacity,
        };
        p.addModifier(s.modifier);
      } else {
        s.modifier.enabled = t > 0.012;
        s.modifier.radius = radius;
        s.modifier.opacity = opacity;
        s.modifier.fillColor.h = h;
        s.modifier.fillColor.s = sat;
        s.modifier.fillColor.l = lit;
      }
      if (t <= 0.012 && typeof p.removeModifier === "function") {
        p.removeModifier("energy-shockwave");
        s.modifier = null;
      }
    }
  }

  /* ========================================================================
   *  SHOCKWAVE FIELD
   * ======================================================================== */
  function canvasRadius(cont) {
    var canvas = getCanvasEl(cont);
    if (!canvas) return 900;
    return Math.hypot(canvas.width, canvas.height) * 0.7;
  }

  function spawnWave(x, y) {
    var radius = ENERGY.waveRadius > 0 ? ENERGY.waveRadius : canvasRadius(container);
    waves.push({
      x: x,
      y: y,
      t0: performance.now(),
      speed: ENERGY.waveSpeed,
      radius: radius,
      width: ENERGY.waveWidth,
      strength: ENERGY.waveStrength,
      duration: ENERGY.duration,
      seed: ENERGY.waveSeed,
    });
    startLoop();
  }

  function sampleWaves(px, py, now) {
    var i;
    var w;
    var elapsed;
    var t;
    var envelope;
    var dx;
    var dy;
    var dist;
    var front;
    var delta;
    var sigma;
    var crest;
    var wake;
    var reach;
    var field;
    var nx;
    var ny;
    var swirl;
    var forceX = 0;
    var forceY = 0;
    var energy = 0;

    for (i = 0; i < waves.length; i++) {
      w = waves[i];
      elapsed = (now - w.t0) / 1000;
      if (elapsed < 0 || elapsed > w.duration) continue;

      t = elapsed / w.duration;
      envelope = Math.pow(1 - t, 1.28) * (1 - Math.exp(-elapsed * 7));

      dx = px - w.x;
      dy = py - w.y;
      dist = Math.hypot(dx, dy);
      if (dist < 0.0001) dist = 0.0001;

      front = w.speed * elapsed + w.seed;
      delta = dist - front;
      sigma = w.width;

      crest = Math.exp((-0.5 * delta * delta) / (sigma * sigma));
      wake = delta < 0 ? Math.exp(delta / (sigma * 2.5)) * 0.4 : 0;
      reach = 1 / (1 + Math.exp((dist - w.radius) / (sigma * 0.55)));
      field = Math.min(1, crest + wake) * reach * envelope;

      if (field < 0.002) continue;

      nx = dx / dist;
      ny = dy / dist;
      swirl = ENERGY.swirl * Math.sin(dist * 0.035 + elapsed * 5.2) * field;

      forceX += (nx * field + -ny * swirl) * w.strength;
      forceY += (ny * field + nx * swirl) * w.strength;
      energy += field;
    }

    return {
      forceX: forceX,
      forceY: forceY,
      energy: Math.min(1, energy),
    };
  }

  function pruneWaves(now) {
    var i = waves.length;
    while (i--) {
      if (now - waves[i].t0 > waves[i].duration * 1000 + 80) {
        waves.splice(i, 1);
      }
    }
  }

  function hasActivity() {
    if (waves.length) return true;
    var busy = false;
    eachParticle(container, function (p) {
      var s = particleState.get(p);
      if (!s) return;
      if (s.energy > 0.01 || Math.abs(s.extraVx) + Math.abs(s.extraVy) > 0.02) {
        busy = true;
      }
    });
    return busy;
  }

  function tick(ts) {
    rafId = 0;
    if (!container || container.destroyed) return;

    var now = ts || performance.now();
    var dt = lastTs ? Math.min(32, now - lastTs) : 16.67;
    lastTs = now;
    var factor = dt / 16.67;
    var damp = Math.pow(ENERGY.decay, factor);
    var energyDamp = Math.pow(Math.min(0.94, ENERGY.decay + 0.02), factor);
    var push = ENERGY.displacement * 0.075 * factor;
    var maxV = ENERGY.displacement * 0.42;
    var mag;

    pruneWaves(now);

    eachParticle(container, function (p) {
      var pos = p.position;
      if (!pos) return;

      var sample = sampleWaves(pos.x, pos.y, now);
      var s;
      if (sample.energy < 0.002 && !particleState.has(p)) return;

      s = restOf(p);
      s.extraVx += sample.forceX * push;
      s.extraVy += sample.forceY * push;

      mag = Math.hypot(s.extraVx, s.extraVy);
      if (mag > maxV) {
        s.extraVx = (s.extraVx / mag) * maxV;
        s.extraVy = (s.extraVy / mag) * maxV;
      }

      pos.x += s.extraVx * factor;
      pos.y += s.extraVy * factor;
      s.extraVx *= damp;
      s.extraVy *= damp;

      if (sample.energy >= s.energy) s.energy = sample.energy;
      else s.energy *= energyDamp;

      if (s.energy < 0.008) s.energy = 0;
      if (Math.abs(s.extraVx) < 0.008) s.extraVx = 0;
      if (Math.abs(s.extraVy) < 0.008) s.extraVy = 0;

      applyVisual(p, s, s.energy);
    });

    if (hasActivity()) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTs = 0;
    }
  }

  function startLoop() {
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  /* ========================================================================
   *  POINTER
   * ======================================================================== */
  function eventPoint(e) {
    if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches[0]) {
      return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  }

  function heroElement() {
    var named = document.querySelector(ENERGY.heroSelector);
    var el = document.getElementById(ENERGY.containerId);
    var canvas = getCanvasEl(container);
    return named || (el && el.parentElement) || el || canvas;
  }

  function insideHero(clientX, clientY) {
    var hero = heroElement();
    if (!hero) return false;
    var r = hero.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }

  function toParticleSpace(clientX, clientY) {
    var canvas = getCanvasEl(container);
    if (!canvas) return null;
    var r = canvas.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    return {
      x: (clientX - r.left) * (canvas.width / r.width),
      y: (clientY - r.top) * (canvas.height / r.height),
    };
  }

  function isInteractive(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("a, button, input, textarea, select, label, [role='button'], [data-no-shockwave]");
  }

  function onPointer(e) {
    if (!clickEnabled || !container || e.button) return;
    if (isInteractive(e.target)) return;
    var pt = eventPoint(e);
    if (!insideHero(pt.x, pt.y)) return;
    var local = toParticleSpace(pt.x, pt.y);
    if (!local) return;
    spawnWave(local.x, local.y);
  }

  function bindPointer() {
    document.addEventListener("pointerdown", onPointer, { passive: true });
  }

  /* ========================================================================
   *  START
   * ======================================================================== */
  async function boot() {
    mediaFlags();
    injectCss();

    var mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var mqMobile = window.matchMedia("(max-width: " + ENERGY.mobileMaxWidth + "px)");
    var onMedia = function () {
      mediaFlags();
    };
    if (mqMotion.addEventListener) mqMotion.addEventListener("change", onMedia);
    else mqMotion.addListener(onMedia);
    if (mqMobile.addEventListener) mqMobile.addEventListener("change", onMedia);
    else mqMobile.addListener(onMedia);

    var engine = await ensureEngine();
    container = await loadParticles(engine);

    if (!container) {
      console.warn(
        "[energy-shockwave] No tsParticles container. Add <div id=\"" +
          ENERGY.containerId +
          "\"></div> inside your hero."
      );
      return;
    }

    bindPointer();
    window.__energyShockwaveReady = true;
  }

  function start() {
    boot().catch(function (err) {
      console.error("[energy-shockwave]", err);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
