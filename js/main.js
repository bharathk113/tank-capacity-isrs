import {
  TABLE_1_DATASETS,
  TABLE_2_LAXMAPUR,
  STUDY_TANKS,
  RSS_PRESETS,
  BIBTEX_CITATION,
} from './data.js';
import { initTank3D } from './tank3d.js';

/* ==========================================================================
   1. KaTeX Equation Rendering
   ========================================================================== */
function renderEquations() {
  if (typeof window.katex === 'undefined') return false;
  const equations = [
    ['eq-frustum', '\\Delta V = \\frac{\\Delta h}{3}\\left(A_1 + A_2 + \\sqrt{A_1 A_2}\\right)'],
    ['eq-trapezoidal', '\\Delta V = \\frac{\\Delta h}{2}\\left(A_1 + A_2\\right)'],
    ['eq-grid', '\\Delta V = \\iint_R h \\, \\delta A, \\qquad \\delta A = \\delta x \\times \\delta y'],
    ['eq-rss', '\\frac{\\sigma_V}{V} = \\sqrt{\\left(\\frac{\\sigma_z}{H_{\\max}}\\right)^2 + \\left(\\frac{\\sigma_A}{A}\\right)^2}'],
    ['eq-area-err', '\\sigma_A \\approx P \\cdot \\left(\\frac{\\sigma_z}{\\tan\\theta}\\right)'],
  ];

  for (const [id, tex] of equations) {
    const el = document.getElementById(id);
    if (!el) continue;
    window.katex.render(tex, el, { displayMode: true, throwOnError: false });
  }
  return true;
}

function initKaTeX() {
  if (renderEquations()) return;
  window.addEventListener('load', () => {
    renderEquations();
  });
}

/* ==========================================================================
   2. Table 1 Population
   ========================================================================== */
function populateTable1() {
  const tbody = document.getElementById('table1-body');
  if (!tbody) return;
  tbody.innerHTML = TABLE_1_DATASETS.map(
    (row) => `
      <tr>
        <td><strong>${row.type}</strong></td>
        <td>${row.description}</td>
        <td>${row.sensor}</td>
        <td class="mono">${row.date}</td>
        <td>${row.application}</td>
      </tr>
    `
  ).join('');
}

/* ==========================================================================
   3. Lightbox Modal (Accessible, keyboard-friendly)
   ========================================================================== */
function initLightbox() {
  const modal = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  if (!modal || !img || !caption || !closeBtn) return;

  let lastTrigger = null;

  const open = (src, alt, cap, trigger) => {
    lastTrigger = trigger || null;
    img.src = src;
    img.alt = alt || cap || 'Enlarged scientific figure';
    caption.textContent = cap || '';
    modal.hidden = false;
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    img.src = '';
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-lightbox-src]');
    if (!btn) return;
    const innerImg = btn.querySelector('img');
    open(
      btn.dataset.lightboxSrc,
      innerImg ? innerImg.alt : '',
      btn.dataset.lightboxCaption || '',
      btn
    );
  });

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (ev) => {
    if (ev.target === modal) close();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !modal.hidden) close();
  });
}

/* ==========================================================================
   4. Study Area & Validation 4-Tab Switcher
   ========================================================================== */
function renderTankPanel(tankId) {
  const panel = document.getElementById('tank-panel');
  const tank = STUDY_TANKS[tankId];
  if (!panel || !tank) return;

  const isWarn = tank.id === 'majidpur';
  const statusClass = isWarn ? 'tank-status-pill--warn' : 'tank-status-pill--ok';

  const findingsHtml = tank.keyFindings.map((f) => `<li>${f}</li>`).join('');

  const figuresHtml = tank.figures
    .map(
      (fig) => `
      <figure class="plate-figure">
        <button type="button" class="figure-btn" data-lightbox-src="${fig.src}" data-lightbox-caption="${fig.caption.replace(/"/g, '&quot;')}">
          <img src="${fig.src}" alt="${fig.alt.replace(/"/g, '&quot;')}" width="${fig.width}" height="${fig.height}" loading="lazy">
        </button>
        <figcaption>
          <span>${fig.caption}</span>
          <span class="zoom-hint">Enlarge</span>
        </figcaption>
      </figure>
    `
    )
    .join('');

  const table2Html = tank.showTable2
    ? `
      <div class="table-wrap">
        <table class="data-table">
          <caption>Table 2 — Comparison of capacity information from UAV and Pleiades-1A DSMs (Laxmapur Tank)</caption>
          <thead>
            <tr>
              <th scope="col" class="num">Elevation (m MSL)</th>
              <th scope="col" class="num">Area UAV (ha)</th>
              <th scope="col" class="num">Area Satellite (ha)</th>
              <th scope="col" class="num">Capacity UAV (MCM)</th>
              <th scope="col" class="num">Capacity Sat (MCM)</th>
              <th scope="col" class="num">Difference (MCM)</th>
              <th scope="col" class="num">% Difference</th>
            </tr>
          </thead>
          <tbody>
            ${TABLE_2_LAXMAPUR.map(
              (r) => `
              <tr>
                <td class="num">${r.elevation}</td>
                <td class="num">${r.areaUav}</td>
                <td class="num">${r.areaSat}</td>
                <td class="num">${r.capUav}</td>
                <td class="num">${r.capSat}</td>
                <td class="num">${r.diff}</td>
                <td class="num"><strong>${r.pct}</strong></td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    `
    : '';

  panel.setAttribute('aria-labelledby', `tab-${tank.id}`);
  panel.innerHTML = `
    <div class="tank-panel__top">
      <div>
        <span class="tank-status-pill ${statusClass}">${tank.thresholdStatus}</span>
        <h3>${tank.label}</h3>
        <p class="prose muted" style="font-size:0.93rem; margin:0.45rem 0 0 0;">${tank.summary}</p>
        <ul class="tank-findings">${findingsHtml}</ul>
      </div>

      <dl class="tank-specs">
        <div class="tank-specs__row"><dt>Coordinates</dt><dd>${tank.coords}</dd></div>
        <div class="tank-specs__row"><dt>Surface Area</dt><dd>${tank.areaHa}</dd></div>
        <div class="tank-specs__row"><dt>Catchment</dt><dd>${tank.catchment}</dd></div>
        <div class="tank-specs__row"><dt>Elevation Range</dt><dd>${tank.depthRange}</dd></div>
        <div class="tank-specs__row"><dt>Contour Interval</dt><dd>${tank.contourInterval}</dd></div>
        <div class="tank-specs__row"><dt>Capacity / Sample</dt><dd>${tank.maxCapacity}</dd></div>
        <div class="tank-specs__row"><dt>Error Metric</dt><dd>${tank.rssUncertainty}</dd></div>
        <div class="tank-specs__row"><dt>Acquisition State</dt><dd>${tank.state}</dd></div>
      </dl>
    </div>

    ${table2Html}

    <div class="tank-figures">
      ${figuresHtml}
    </div>
  `;
}

function initTankTabs() {
  const tabs = Array.from(document.querySelectorAll('.tank-tab'));
  if (!tabs.length) return;

  const activate = (id, syncUrl = false) => {
    const valid = STUDY_TANKS[id] ? id : 'shamirpet';
    tabs.forEach((t) => {
      const selected = t.dataset.tank === valid;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
    });
    renderTankPanel(valid);
    if (syncUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('tank', valid);
      window.history.replaceState({}, '', url);
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab.dataset.tank, true));
    tab.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus();
        activate(next.dataset.tank, true);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        activate(prev.dataset.tank, true);
      }
    });
  });

  const initial = new URLSearchParams(window.location.search).get('tank') || 'shamirpet';
  activate(initial, false);
}

/* ==========================================================================
   5. Interactive RSS Uncertainty Calculator (Eq. 4 & Eq. 5)
   ========================================================================== */
function initRSSCalculator() {
  const areaInput = document.getElementById('calc-area');
  const depthInput = document.getElementById('calc-depth');
  const rmseInput = document.getElementById('calc-rmse');
  const slopeInput = document.getElementById('calc-slope');

  const areaVal = document.getElementById('calc-area-val');
  const depthVal = document.getElementById('calc-depth-val');
  const rmseVal = document.getElementById('calc-rmse-val');
  const slopeVal = document.getElementById('calc-slope-val');

  const totalEl = document.getElementById('rss-total');
  const badgeEl = document.getElementById('rss-badge');
  const vertPctEl = document.getElementById('rss-vert-pct');
  const areaPctEl = document.getElementById('rss-area-pct');
  const vertBar = document.getElementById('rss-vert-bar');
  const areaBar = document.getElementById('rss-area-bar');
  const perimEl = document.getElementById('rss-perim');
  const paEl = document.getElementById('rss-pa');
  const noteEl = document.getElementById('rss-note');
  const presetRow = document.getElementById('rss-presets');

  if (!areaInput || !depthInput || !rmseInput || !slopeInput || !presetRow) return;

  // Render preset buttons
  let activePreset = 'threshold';
  presetRow.innerHTML = RSS_PRESETS.map(
    (p) =>
      `<button type="button" class="preset-btn" data-preset="${p.id}" aria-pressed="${p.id === activePreset}">${p.label}</button>`
  ).join('');

  // Exact P/A overrides when user selects Shamirpet or Majidpur benchmark presets
  const PRESET_EXACT_PA = {
    shamirpet: { pa: 0.0049, slopeDeg: 2.0 },
    majidpur: { pa: 0.063, slopeDeg: 10.0 },
    threshold: { pa: 0.04, slopeDeg: 10.0 },
  };

  const update = () => {
    const areaHa = Number(areaInput.value);
    const areaM2 = areaHa * 10000;
    const depthM = Number(depthInput.value);
    const rmseM = Number(rmseInput.value);
    const slopeDeg = Number(slopeInput.value);
    const tanTheta = Math.tan((slopeDeg * Math.PI) / 180);

    // Default compact tank perimeter P = 4 * sqrt(A); use paper exact P/A when preset active
    const exactOverride = activePreset && PRESET_EXACT_PA[activePreset];
    const paRatio = exactOverride ? exactOverride.pa : 4 / Math.sqrt(areaM2);
    const perimM = paRatio * areaM2;

    const vertErr = rmseM / depthM;
    const areaErr = (paRatio * rmseM) / tanTheta;
    const totalErr = Math.sqrt(vertErr * vertErr + areaErr * areaErr);

    const vertPct = vertErr * 100;
    const areaPct = areaErr * 100;
    const totalPct = totalErr * 100;

    areaVal.textContent = `${areaHa.toFixed(areaHa >= 10 ? 1 : 2)} ha`;
    depthVal.textContent = `${depthM.toFixed(2)} m`;
    rmseVal.textContent = `${rmseM.toFixed(3)} m`;
    slopeVal.textContent = `${slopeDeg.toFixed(1)}°`;

    totalEl.textContent = `${totalPct.toFixed(2)}%`;
    vertPctEl.textContent = `${vertPct.toFixed(2)}%`;
    areaPctEl.textContent = `${areaPct.toFixed(2)}%`;

    vertBar.style.width = `${Math.min(100, (vertPct / 50) * 100)}%`;
    areaBar.style.width = `${Math.min(100, (areaPct / 50) * 100)}%`;

    perimEl.textContent = `${Math.round(perimM).toLocaleString('en-US')} m`;
    paEl.textContent = `${paRatio.toFixed(4)} m⁻¹`;

    const meetsArea = areaHa >= 1.0;
    const meetsDepth = depthM >= 2.0;
    const meetsBoth = meetsArea && meetsDepth;

    totalEl.className = `rss-hero__num ${meetsBoth && totalPct <= 25.5 ? 'rss-hero__num--ok' : 'rss-hero__num--warn'}`;
    if (meetsBoth) {
      badgeEl.className = 'threshold-badge threshold-badge--pass';
      badgeEl.textContent = totalPct <= 25.5 ? 'Meets ≥ 1 ha / ≥ 2 m' : 'Area/Depth OK · High RMSE';
    } else {
      badgeEl.className = 'threshold-badge threshold-badge--fail';
      const missing = !meetsArea && !meetsDepth ? '< 1 ha & < 2 m' : !meetsArea ? 'Below 1 ha threshold' : 'Below 2 m threshold';
      badgeEl.textContent = `Flag: ${missing}`;
    }

    if (activePreset) {
      const pObj = RSS_PRESETS.find((p) => p.id === activePreset);
      if (pObj) noteEl.textContent = pObj.note;
    } else {
      noteEl.textContent =
        'Custom tank parameters using compact shoreline scaling (P = 4√A). Conservative RSS upper bound decreases rapidly as surface area and depth exceed 1 ha and 2 m.';
    }
  };

  const clearPreset = () => {
    activePreset = null;
    presetRow.querySelectorAll('.preset-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  };

  [areaInput, depthInput, rmseInput, slopeInput].forEach((inp) => {
    inp.addEventListener('input', () => {
      clearPreset();
      update();
    });
  });

  presetRow.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.preset-btn');
    if (!btn) return;
    const preset = RSS_PRESETS.find((p) => p.id === btn.dataset.preset);
    if (!preset) return;
    activePreset = preset.id;
    presetRow.querySelectorAll('.preset-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    areaInput.value = String(preset.areaHa);
    depthInput.value = String(preset.depthM);
    rmseInput.value = String(preset.rmseM);
    slopeInput.value = String(PRESET_EXACT_PA[preset.id]?.slopeDeg ?? 10.0);
    update();
  });

  update();
}

/* ==========================================================================
   6. Copyable BibTeX
   ========================================================================== */
function initBibtex() {
  const codeEl = document.getElementById('bibtex-content');
  const btn = document.getElementById('copy-bibtex-btn');
  const live = document.getElementById('copy-live');
  if (!codeEl || !btn) return;

  codeEl.textContent = BIBTEX_CITATION;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX_CITATION);
      btn.textContent = 'Copied';
      btn.classList.add('is-copied');
      if (live) live.textContent = 'BibTeX citation copied to clipboard.';
      setTimeout(() => {
        btn.textContent = 'Copy BibTeX';
        btn.classList.remove('is-copied');
      }, 2200);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(codeEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = 'Selected (Ctrl+C)';
      if (live) live.textContent = 'BibTeX selected. Press Ctrl+C to copy.';
      setTimeout(() => {
        btn.textContent = 'Copy BibTeX';
      }, 2400);
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initKaTeX();
  populateTable1();
  initLightbox();
  initTankTabs();
  initRSSCalculator();
  initBibtex();
  initTank3D();
});
