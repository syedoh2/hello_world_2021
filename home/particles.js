(function () {
  "use strict";

  /* ==========================================
     SETTINGS
  ========================================== */

  const SETTINGS = {
    containerId: "tsparticles",
    color: "#7C5CFF",
    energyColor: "#FFFFFF",
    midColor: "#B9A7FF",
    background: "#07060d",
    particleCount: 80,
    mobileParticleCount: 36,
    fpsLimit: 60,
    waveSpeed: 650,
    waveRadius: 0,
    waveWidth: 140,
    waveSeed: 18,
    pushForce: 140,
    glowStrength: 1,
    sizeBoost: 3.2,
    decay: 0.92,
    maxWaves: 4,
    mobileMaxWidth: 768,
  };

  const hslRest = hexToHsl(SETTINGS.color);
  const hslMid = hexToHsl(SETTINGS.midColor);
  const hslHot = hexToHsl(SETTINGS.energyColor);

  let container = null;
  let waves = [];
  let rest = new WeakMap();
  let rafId = 0;
  let lastTime = 0;
  let reducedMotion = false;
  let pointerHits = 0;

  /* ==========================================
     COLOR / MATH
  ========================================== */

  function hexToHsl(hex) {
    let value = hex.replace("#", "").trim();
    if (value.length === 3) {
      value = value
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    }

    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;

    if (d === 0) {
      return { h: 0, s: 0, l: l * 100 };
    }

    const s = d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }

    return {
      h: (h * 60 + 360) % 360,
      s: s * 100,
      l: l * 100,
    };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpHsl(a, b, t) {
    let dh = b.h - a.h;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    return {
      h: (a.h + dh * t + 360) % 360,
      s: lerp(a.s, b.s, t),
      l: lerp(a.l, b.l, t),
    };
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /* ==========================================
     PARTICLES
  ========================================== */

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function isMobile() {
    return window.matchMedia("(max-width: " + SETTINGS.mobileMaxWidth + "px)").matches;
  }

  function resolveContainer(loaded) {
    if (loaded && loaded.particles) return loaded;
    if (typeof tsParticles.item === "function") {
      return tsParticles.item(0) || loaded;
    }
    return loaded;
  }

  function eachParticle(fn) {
    const particles = container && container.particles;
    if (!particles) return;

    if (typeof particles.get === "function" && typeof particles.count === "number") {
      for (let i = 0; i < particles.count; i++) {
        const particle = particles.get(i);
        if (particle && !particle.destroyed) fn(particle);
      }
      return;
    }

    if (typeof particles.filter === "function") {
      particles.filter(function () {
        return true;
      }).forEach(fn);
      return;
    }

    if (typeof particles.forEach === "function") {
      particles.forEach(fn);
      return;
    }

    const list = particles.array;
    if (Array.isArray(list)) {
      for (let i = 0; i < list.length; i++) fn(list[i]);
    }
  }

  function getCanvas() {
    const canvas = container && container.canvas;
    if (canvas) {
      if (canvas.domElement) return canvas.domElement;
      if (canvas.element) return canvas.element;
      if (canvas.el) return canvas.el;
    }
    return document.querySelector("#" + SETTINGS.containerId + " canvas");
  }

  function canvasScale() {
    const canvas = getCanvas();
    if (!canvas) return 1;
    const rect = canvas.getBoundingClientRect();
    return rect.width > 0 ? canvas.width / rect.width : 1;
  }

  function remember(particle) {
    const cached = rest.get(particle);
    if (cached && cached.id === particle.id) return cached;

    const state = {
      id: particle.id,
      opacity: readOpacity(particle),
      size: readSize(particle),
      color: readHsl(particle),
      extraVx: 0,
      extraVy: 0,
      glow: 0,
      modifier: null,
    };

    rest.set(particle, state);
    return state;
  }

  function readOpacity(particle) {
    if (particle.opacity && typeof particle.opacity.value === "number") {
      return particle.opacity.value;
    }
    if (typeof particle.getOpacity === "function") {
      const opacity = particle.getOpacity();
      if (typeof opacity === "number") return opacity;
      if (opacity && typeof opacity.fillOpacity === "number") return opacity.fillOpacity;
    }
    return 0.35;
  }

  function readSize(particle) {
    if (typeof particle.getRadius === "function") return particle.getRadius();
    if (particle.size && typeof particle.size.value === "number") return particle.size.value;
    return 1.6;
  }

  function readHsl(particle) {
    if (typeof particle.getFillColor === "function") {
      const fill = particle.getFillColor();
      if (fill && typeof fill.h === "number" && fill.s > 1) {
        return { h: fill.h, s: fill.s, l: fill.l };
      }
    }
    const color = particle.fillColor || particle.color;
    if (color && color.h && typeof color.h.value === "number" && color.s.value > 1) {
      return {
        h: color.h.value,
        s: color.s.value,
        l: color.l.value,
      };
    }
    return { h: hslRest.h, s: hslRest.s, l: hslRest.l };
  }

  function writeVisual(particle, state) {
    const glow = state.glow;
    const size = state.size + SETTINGS.sizeBoost * glow;
    const opacity = clamp(state.opacity + SETTINGS.glowStrength * 0.55 * glow, 0, 1);
    const mix =
      glow > 0.55
        ? lerpHsl(hslMid, hslHot, (glow - 0.55) / 0.45)
        : lerpHsl(state.color, hslMid, glow / 0.55);

    if (particle.size && typeof particle.size.value === "number") {
      particle.size.value = size;
    }

    if (particle.opacity && typeof particle.opacity.value === "number") {
      particle.opacity.value = opacity;
    }

    if (particle.fillColor && particle.fillColor.h && typeof particle.fillColor.h.value === "number") {
      particle.fillColor.h.value = mix.h;
      particle.fillColor.s.value = mix.s;
      particle.fillColor.l.value = mix.l;
    }

    if (typeof particle.addModifier !== "function") return;

    if (glow <= 0.012) {
      if (state.modifier && typeof particle.removeModifier === "function") {
        particle.removeModifier("home-wave");
        state.modifier = null;
      }
      return;
    }

    if (!state.modifier) {
      state.modifier = {
        id: "home-wave",
        enabled: true,
        priority: 80,
        fillColor: { h: mix.h, s: mix.s, l: mix.l },
        radius: size,
        opacity: opacity,
      };
      particle.addModifier(state.modifier);
      return;
    }

    state.modifier.enabled = true;
    state.modifier.radius = size;
    state.modifier.opacity = opacity;
    state.modifier.fillColor.h = mix.h;
    state.modifier.fillColor.s = mix.s;
    state.modifier.fillColor.l = mix.l;
  }

  function fieldOptions() {
    const count = isMobile() ? SETTINGS.mobileParticleCount : SETTINGS.particleCount;

    return {
      fullScreen: { enable: false },
      fpsLimit: isMobile() ? 45 : SETTINGS.fpsLimit,
      detectRetina: true,
      background: { color: { value: "transparent" } },
      pauseOnBlur: true,
      particles: {
        number: {
          value: count,
          density: {
            enable: true,
            width: 1200,
            height: 800,
          },
        },
        color: { value: SETTINGS.color },
        opacity: {
          value: { min: 0.15, max: 0.55 },
        },
        size: {
          value: { min: 1, max: 2.5 },
        },
        move: {
          enable: true,
          speed: 0.45,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "out" },
        },
        links: {
          enable: true,
          distance: 130,
          color: SETTINGS.color,
          opacity: 0.18,
          width: 1,
        },
      },
    };
  }

  /* ==========================================
     WAVES
  ========================================== */

  function canvasPoint(clientX, clientY) {
    const canvas = getCanvas();
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientY < rect.top ||
      clientX > rect.right ||
      clientY > rect.bottom ||
      rect.width < 1 ||
      rect.height < 1
    ) {
      return null;
    }

    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function maxRadius() {
    const canvas = getCanvas();
    if (!canvas || SETTINGS.waveRadius > 0) return SETTINGS.waveRadius || 420;
    return Math.hypot(canvas.width, canvas.height) * 0.55;
  }

  function spawnWave(x, y) {
    if (waves.length >= SETTINGS.maxWaves) waves.shift();

    const scale = canvasScale();
    waves.push({
      x: x,
      y: y,
      radius: SETTINGS.waveSeed * scale,
      strength: 1,
      scale: scale,
    });

    startLoop();
  }

  function spawnCenterWave() {
    const canvas = getCanvas();
    if (!canvas) return;
    spawnWave(canvas.width / 2, canvas.height / 2);
  }

  function isBusy() {
    if (waves.length) return true;

    let busy = false;
    eachParticle(function (particle) {
      const state = rest.get(particle);
      if (!state) return;
      if (state.glow > 0.02 || Math.abs(state.extraVx) + Math.abs(state.extraVy) > 0.02) {
        busy = true;
      }
    });
    return busy;
  }

  function animate(time) {
    rafId = 0;
    if (!container || container.destroyed) return;

    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = time;

    const decay = Math.pow(SETTINGS.decay, delta * 60);
    const reach = maxRadius();

    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i];
      const scale = wave.scale || 1;
      wave.radius += SETTINGS.waveSpeed * scale * delta;
      wave.strength *= decay;

      if (wave.radius > reach || wave.strength < 0.02) {
        waves.splice(i, 1);
      }
    }

    eachParticle(function (particle) {
      const position = particle.position;
      if (!position) return;

      let field = 0;
      let forceX = 0;
      let forceY = 0;
      let scale = 1;

      for (let i = 0; i < waves.length; i++) {
        const wave = waves[i];
        const dx = position.x - wave.x;
        const dy = position.y - wave.y;
        const distance = Math.hypot(dx, dy) || 0.0001;
        const difference = distance - wave.radius;
        const width = SETTINGS.waveWidth * (wave.scale || 1);
        const sigma = width * 0.5;
        const crest = Math.exp(-(difference * difference) / (2 * sigma * sigma));
        const wake = difference < 0 ? Math.exp(difference / (width * 1.15)) * 0.6 : 0;
        const influence = Math.min(1, crest + wake) * wave.strength;
        if (influence < 0.01) continue;

        field += influence;
        forceX += (dx / distance) * influence;
        forceY += (dy / distance) * influence;
        scale = wave.scale || scale;
      }

      const state = field > 0.01 || rest.has(particle) ? remember(particle) : null;
      if (!state) return;

      state.extraVx += forceX * SETTINGS.pushForce * scale * delta;
      state.extraVy += forceY * SETTINGS.pushForce * scale * delta;
      position.x += state.extraVx;
      position.y += state.extraVy;
      state.extraVx *= decay;
      state.extraVy *= decay;

      if (field >= state.glow) state.glow = Math.min(1, field);
      else state.glow *= decay;

      if (state.glow < 0.015) state.glow = 0;
      if (Math.abs(state.extraVx) < 0.01) state.extraVx = 0;
      if (Math.abs(state.extraVy) < 0.01) state.extraVy = 0;

      writeVisual(particle, state);
    });

    if (isBusy()) {
      rafId = requestAnimationFrame(animate);
    } else {
      lastTime = 0;
    }
  }

  function startLoop() {
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(animate);
    }
  }

  /* ==========================================
     POINTER / BOOT
  ========================================== */

  function isInteractive(target) {
    return !!(target && target.closest && target.closest("a, button, input, textarea, select, label, [data-no-wave]"));
  }

  function onPointer(event) {
    if (reducedMotion || !container || event.button) return;
    if (isInteractive(event.target)) return;

    const point = canvasPoint(event.clientX, event.clientY);
    if (!point) return;
    pointerHits += 1;
    spawnWave(point.x, point.y);
  }

  function bindPointer() {
    const hit = document.getElementById("particle-hit") || document;
    hit.addEventListener("pointerdown", onPointer, { passive: true });
  }

  async function boot() {
    reducedMotion = prefersReducedMotion();
    if (reducedMotion || typeof tsParticles === "undefined") {
      window.dispatchEvent(new CustomEvent("particles:ready", { detail: { skipped: true } }));
      return;
    }

    const loader = window.loadSlim || window.loadFull || window.loadBasic;
    if (typeof loader === "function" && !tsParticles.__homeLoaded) {
      await loader(tsParticles);
      tsParticles.__homeLoaded = true;
    }

    const loaded = await tsParticles.load({
      id: SETTINGS.containerId,
      options: fieldOptions(),
    });

    container = resolveContainer(loaded);

    if (!container) {
      window.dispatchEvent(new CustomEvent("particles:ready", { detail: { skipped: true } }));
      return;
    }

    bindPointer();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      } else if (isBusy()) {
        startLoop();
      }
    });

    spawnCenterWave();
    window.dispatchEvent(new CustomEvent("particles:ready"));
  }

  window.HomeParticles = {
    spawnWave: spawnWave,
    spawnCenterWave: spawnCenterWave,
    settings: SETTINGS,
    get waveCount() {
      return waves.length;
    },
    get pointerHits() {
      return pointerHits;
    },
    affectedCount: function () {
      let count = 0;
      eachParticle(function () {
        count += 1;
      });
      return count;
    },
    particleCount: function () {
      const particles = container && container.particles;
      return particles && typeof particles.count === "number" ? particles.count : 0;
    },
    hasCanvas: function () {
      return !!getCanvas();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      boot().catch(function (error) {
        console.error("[home particles]", error);
        window.dispatchEvent(new CustomEvent("particles:ready", { detail: { skipped: true } }));
      });
    });
  } else {
    boot().catch(function (error) {
      console.error("[home particles]", error);
      window.dispatchEvent(new CustomEvent("particles:ready", { detail: { skipped: true } }));
    });
  }
})();
