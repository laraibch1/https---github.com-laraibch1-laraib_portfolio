(() => {
  'use strict';

  /* =========================================================================
     1. NAVIGATION SCROLL STATE & RE-BLOOM TRIGGER
     ========================================================================= */
  const siteNav = document.getElementById('site-nav');
  const rebloomBtn = document.getElementById('rebloom-btn');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteNav.classList.add('scrolled');
    } else {
      siteNav.classList.remove('scrolled');
    }
  }, { passive: true });

  /* =========================================================================
     2. HERO CANVAS: BRASSICA NAPUS BLOOMING LANDSCAPE (Re-triggers on visit)
     ========================================================================= */
  const heroCanvas = document.getElementById('hero-bloom-canvas');
  const heroCtx = heroCanvas.getContext('2d');
  const heroSection = document.getElementById('hero');

  let heroW = 0;
  let heroH = 0;
  let bloomStartTime = performance.now();
  let flowers = [];

  function resizeHeroCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroW = heroSection.offsetWidth;
    heroH = heroSection.offsetHeight;
    heroCanvas.width = heroW * dpr;
    heroCanvas.height = heroH * dpr;
    heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedBrassicaField();
  }

  function getHillHeight(x, layer) {
    if (layer === 0) {
      return heroH * 0.72 + Math.sin(x * 0.0028 + 0.6) * 38 + Math.cos(x * 0.006) * 18;
    }
    if (layer === 1) {
      return heroH * 0.80 + Math.sin(x * 0.0042 + 2.1) * 32 + Math.cos(x * 0.009) * 14;
    }
    return heroH * 0.88 + Math.sin(x * 0.0055 + 4.0) * 22;
  }

  function seedBrassicaField() {
    flowers = [];
    const count = Math.max(26, Math.floor(heroW / 38));
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const x = (heroW / count) * i + (Math.random() * 26 - 13);
      const baseY = getHillHeight(x, layer) + (Math.random() * 28 - 8);
      const stemHeight = (layer === 2 ? 78 : layer === 1 ? 58 : 42) + Math.random() * 28;
      const scale = layer === 2 ? 1.15 : layer === 1 ? 0.9 : 0.7;
      flowers.push({
        x,
        baseY,
        stemHeight,
        scale,
        layer,
        delay: Math.random() * 1100, // staggered bloom timing
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.0014 + Math.random() * 0.001,
        hueShift: Math.random() * 12 - 6
      });
    }
    flowers.sort((a, b) => a.layer - b.layer);
  }

  function triggerHeroRebloom() {
    bloomStartTime = performance.now();
    flowers.forEach((f) => {
      f.delay = Math.random() * 950;
    });
  }

  // Re-trigger the Brassica napus bloom whenever user returns to the header
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
        triggerHeroRebloom();
      }
    });
  }, { threshold: [0.45] });
  heroObserver.observe(heroSection);

  rebloomBtn.addEventListener('click', () => {
    heroSection.scrollIntoView({ behavior: 'smooth' });
    triggerHeroRebloom();
  });

  function drawCruciferBlossom(ctx, x, y, radius, openProgress, hueShift) {
    if (openProgress <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(openProgress, openProgress);

    // 4-petaled cruciferous geometry characteristic of Brassicaceae
    const petalLen = radius * 1.45;
    const petalWid = radius * 0.88;
    const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];

    angles.forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang + Math.sin(openProgress * Math.PI) * 0.12);
      const grad = ctx.createRadialGradient(0, -petalLen * 0.35, 1, 0, -petalLen * 0.5, petalLen);
      grad.addColorStop(0, `hsl(${49 + hueShift}, 96%, 68%)`);
      grad.addColorStop(0.7, `hsl(${44 + hueShift}, 90%, 50%)`);
      grad.addColorStop(1, `hsl(${39 + hueShift}, 85%, 40%)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-petalWid, -petalLen * 0.45, -petalWid * 0.75, -petalLen, 0, -petalLen);
      ctx.bezierCurveTo(petalWid * 0.75, -petalLen, petalWid, -petalLen * 0.45, 0, 0);
      ctx.fill();
      ctx.restore();
    });

    // Botanical green-gold receptacle center
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#2d5a3f';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe066';
    ctx.fill();

    ctx.restore();
  }

  function renderHeroLandscape(now) {
    heroCtx.clearRect(0, 0, heroW, heroH);

    // Warm golden sunrise glow behind rolling green hills
    const sunGrad = heroCtx.createRadialGradient(heroW * 0.74, heroH * 0.34, 15, heroW * 0.74, heroH * 0.34, heroW * 0.48);
    sunGrad.addColorStop(0, 'rgba(242, 201, 76, 0.24)');
    sunGrad.addColorStop(0.5, 'rgba(212, 160, 23, 0.08)');
    sunGrad.addColorStop(1, 'rgba(13, 31, 20, 0)');
    heroCtx.fillStyle = sunGrad;
    heroCtx.fillRect(0, 0, heroW, heroH);

    // Draw 3 layered pastoral hills
    const hillColors = ['#183724', '#1f462e', '#142e1e'];
    for (let layer = 0; layer < 3; layer++) {
      heroCtx.beginPath();
      heroCtx.moveTo(0, heroH);
      for (let x = 0; x <= heroW + 20; x += 20) {
        heroCtx.lineTo(x, getHillHeight(x, layer));
      }
      heroCtx.lineTo(heroW, heroH);
      heroCtx.closePath();
      heroCtx.fillStyle = hillColors[layer];
      heroCtx.fill();
    }

    // Draw blooming Brassica napus stems & flowers
    const elapsed = now - bloomStartTime;
    flowers.forEach((f) => {
      const localT = Math.max(0, elapsed - f.delay);
      const stemGrow = Math.min(1, localT / 750);
      // Ease-out cubic for stem growth
      const stemEase = 1 - Math.pow(1 - stemGrow, 3);

      const bloomRaw = Math.max(0, Math.min(1, (localT - 350) / 950));
      // Elastic-like gentle unfurl for petals
      const bloomEase = bloomRaw === 1 ? 1 : 1 - Math.pow(2, -10 * bloomRaw) * Math.cos((bloomRaw * 10 - 0.75) * ((2 * Math.PI) / 3)) * 0.25;

      const sway = Math.sin(now * f.swaySpeed + f.swayOffset) * 7 * f.scale * stemEase;
      const topX = f.x + sway;
      const topY = f.baseY - f.stemHeight * stemEase;

      // Stem
      heroCtx.beginPath();
      heroCtx.moveTo(f.x, f.baseY + 4);
      heroCtx.quadraticCurveTo(f.x + sway * 0.35, f.baseY - f.stemHeight * 0.5 * stemEase, topX, topY);
      heroCtx.strokeStyle = f.layer === 2 ? '#4d8f66' : '#356b4a';
      heroCtx.lineWidth = 2.4 * f.scale;
      heroCtx.stroke();

      // Basal leaves
      if (stemEase > 0.35) {
        heroCtx.fillStyle = '#3b7551';
        heroCtx.beginPath();
        heroCtx.ellipse(f.x - 7 * f.scale, f.baseY - 12 * f.scale, 8 * f.scale, 3.5 * f.scale, -0.5, 0, Math.PI * 2);
        heroCtx.fill();
      }

      // Main terminal blossom + lateral buds
      drawCruciferBlossom(heroCtx, topX, topY, 9.5 * f.scale, bloomEase, f.hueShift);
      if (bloomEase > 0.45) {
        drawCruciferBlossom(heroCtx, topX - 10 * f.scale, topY + 11 * f.scale, 6 * f.scale, (bloomEase - 0.45) * 1.8, f.hueShift);
        drawCruciferBlossom(heroCtx, topX + 10 * f.scale, topY + 14 * f.scale, 5.5 * f.scale, (bloomEase - 0.45) * 1.8, f.hueShift);
      }
    });

    requestAnimationFrame(renderHeroLandscape);
  }

  /* =========================================================================
     3. FALLING MUSTARD PETALS FLOATING ONTO LOWER-PORTION WATER SURFACE
     ========================================================================= */
  const pwCanvas = document.getElementById('petal-water-canvas');
  const pwCtx = pwCanvas.getContext('2d');

  let pwW = 0;
  let pwH = 0;
  let petals = [];
  let ripples = [];
  let lastScrollY = window.scrollY;

  function resizePWCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pwW = window.innerWidth;
    pwH = window.innerHeight;
    pwCanvas.width = pwW * dpr;
    pwCanvas.height = pwH * dpr;
    pwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(spawnAtTop = true) {
    return {
      x: Math.random() * pwW,
      y: spawnAtTop ? -20 - Math.random() * pwH * 0.4 : Math.random() * pwH * 0.85,
      size: 5.5 + Math.random() * 5.5,
      vy: 0.45 + Math.random() * 0.65,
      vx: -0.25 + Math.random() * 0.5,
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: 0.015 + Math.random() * 0.015,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      floating: false,
      floatLaneOffset: Math.random() * 55,
      opacity: 0.85 + Math.random() * 0.15
    };
  }

  function initPetals() {
    petals = [];
    const total = Math.min(34, Math.max(18, Math.floor(pwW / 42)));
    for (let i = 0; i < total; i++) {
      petals.push(createPetal(false));
    }
  }

  function addRipple(x, y) {
    if (ripples.length > 24) ripples.shift();
    ripples.push({
      x,
      y,
      r: 3,
      maxR: 34 + Math.random() * 22,
      alpha: 0.45
    });
  }

  function drawSingleMustardPetal(ctx, p, waterPresence) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    if (p.floating) {
      // Slightly foreshortened perspective when resting flat on water
      ctx.scale(1.1, 0.55);
    }

    const grad = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
    grad.addColorStop(0, '#ffe066');
    grad.addColorStop(0.65, '#e6b800');
    grad.addColorStop(1, '#c89610');

    ctx.globalAlpha = p.opacity * (0.35 + waterPresence * 0.65);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.4, p.size * 0.8, p.size * 0.85, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.85, -p.size * 0.95, -p.size * 0.4, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  function renderPetalsAndWater(now) {
    pwCtx.clearRect(0, 0, pwW, pwH);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const scrollDelta = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;

    // Water rises smoothly in the lower viewport as user moves down the page
    // Starts appearing after leaving the hero section (> 12% scroll)
    const waterVisibility = Math.max(0, Math.min(1, (scrollProgress - 0.1) / 0.35));
    const waterDepth = waterVisibility * Math.min(135, pwH * 0.17);
    const waterTopY = pwH - waterDepth;

    // Draw tranquil botanical water plane at the bottom when scrolled down
    if (waterVisibility > 0.01) {
      const waterGrad = pwCtx.createLinearGradient(0, waterTopY, 0, pwH);
      waterGrad.addColorStop(0, `rgba(26, 61, 43, ${0.18 * waterVisibility})`);
      waterGrad.addColorStop(0.35, `rgba(19, 48, 34, ${0.42 * waterVisibility})`);
      waterGrad.addColorStop(1, `rgba(11, 29, 20, ${0.72 * waterVisibility})`);

      pwCtx.beginPath();
      pwCtx.moveTo(0, pwH);
      for (let x = 0; x <= pwW + 24; x += 24) {
        const waveY = waterTopY + Math.sin(x * 0.014 + now * 0.0018) * 3.5 + Math.cos(x * 0.027 - now * 0.0012) * 2;
        pwCtx.lineTo(x, waveY);
      }
      pwCtx.lineTo(pwW, pwH);
      pwCtx.closePath();
      pwCtx.fillStyle = waterGrad;
      pwCtx.fill();

      // Shimmering mustard-gold water surface highlight line
      pwCtx.beginPath();
      for (let x = 0; x <= pwW + 24; x += 24) {
        const waveY = waterTopY + Math.sin(x * 0.014 + now * 0.0018) * 3.5 + Math.cos(x * 0.027 - now * 0.0012) * 2;
        if (x === 0) pwCtx.moveTo(x, waveY);
        else pwCtx.lineTo(x, waveY);
      }
      pwCtx.strokeStyle = `rgba(242, 201, 76, ${0.35 * waterVisibility})`;
      pwCtx.lineWidth = 1.5;
      pwCtx.stroke();
    }

    // Update & render ripples on water surface
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 0.45;
      rp.alpha *= 0.975;
      if (rp.r >= rp.maxR || rp.alpha < 0.02) {
        ripples.splice(i, 1);
        continue;
      }
      pwCtx.save();
      pwCtx.translate(rp.x, rp.y);
      pwCtx.scale(1.8, 0.45);
      pwCtx.beginPath();
      pwCtx.arc(0, 0, rp.r, 0, Math.PI * 2);
      pwCtx.strokeStyle = `rgba(242, 201, 76, ${rp.alpha * waterVisibility})`;
      pwCtx.lineWidth = 1.2;
      pwCtx.stroke();
      pwCtx.restore();
    }

    // Update & render falling / floating mustard petals
    petals.forEach((p) => {
      const targetWaterY = waterTopY + 12 + (p.floatLaneOffset % Math.max(18, waterDepth - 14));

      if (!p.floating) {
        // Drift downward, accelerated gently by downward scroll
        const scrollBoost = Math.max(0, scrollDelta * 0.14);
        p.y += p.vy + scrollBoost;
        p.swayPhase += p.swayFreq;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.65;
        p.rotation += p.rotSpeed;

        // Check if petal touches the lower water plane
        if (waterVisibility > 0.15 && p.y >= targetWaterY) {
          p.y = targetWaterY;
          p.floating = true;
          addRipple(p.x, p.y);
        } else if (p.y > pwH + 20) {
          Object.assign(p, createPetal(true));
        }
      } else {
        // Slowly floating along the rippling water current
        if (waterVisibility <= 0.12) {
          // If user scrolls back up to the top header, release petals back into the breeze
          p.floating = false;
        } else {
          p.y = targetWaterY + Math.sin(p.x * 0.015 + now * 0.0018) * 3;
          p.x += 0.28 + Math.sin(now * 0.001 + p.swayPhase) * 0.12;
          p.rotation = Math.sin(now * 0.0012 + p.swayPhase) * 0.25;

          if (p.x > pwW + 25) {
            Object.assign(p, createPetal(true));
          }
        }
      }

      drawSingleMustardPetal(pwCtx, p, Math.max(0.25, waterVisibility));
    });

    requestAnimationFrame(renderPetalsAndWater);
  }

  /* =========================================================================
     4. PUBLICATIONS FILTER, REVEAL ANIMATIONS & INTERACTIVE CONTROLS
     ========================================================================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const pubItems = document.querySelectorAll('.pub-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      pubItems.forEach((item) => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // References accordion toggle
  const refToggle = document.getElementById('ref-toggle');
  const refGrid = document.getElementById('ref-grid');
  const refArrow = refToggle.querySelector('.ref-arrow');

  refToggle.addEventListener('click', () => {
    const isExpanded = refToggle.getAttribute('aria-expanded') === 'true';
    refToggle.setAttribute('aria-expanded', String(!isExpanded));
    refGrid.hidden = isExpanded;
    refArrow.textContent = isExpanded ? '+' : '−';
  });

  // Copy email helper on click
  const copyEmailBtn = document.getElementById('copy-email');
  if (copyEmailBtn && navigator.clipboard) {
    copyEmailBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(copyEmailBtn.dataset.copy).catch(() => {});
      const small = copyEmailBtn.querySelector('small');
      if (small) {
        const orig = small.textContent;
        small.textContent = 'Copied to clipboard!';
        setTimeout(() => { small.textContent = orig; }, 2200);
      }
    });
  }

  // Intersection Observer for clean entrance reveals
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // Initialize Canvases
  window.addEventListener('resize', () => {
    resizeHeroCanvas();
    resizePWCanvas();
  });

  resizeHeroCanvas();
  resizePWCanvas();
  initPetals();
  requestAnimationFrame(renderHeroLandscape);
  requestAnimationFrame(renderPetalsAndWater);
})();
