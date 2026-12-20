/**
 * Real Shamirpet Lake 3D Bathymetric Terrain Model & Live EAC Slicer
 * Loads the reconstructed 260×187 Float32 elevation grid (lightly smoothed
 * strictly inside the lake bed, mean Δ = 0.10 m) and exact shoreline mask
 * extracted from shamirpet_lake_3d_bundle.zip (derived from Figs. 5 & 6).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Timer } from 'three/addons/misc/Timer.js';

const BASE_ELEV_M = 480.0;
const SLIDER_MIN = 481.0;
const SLIDER_MAX = 487.0;
const OPTICAL_CUTOFF = 483.2;
const CONTOUR_STEP = 0.5;
const WORLD_W = 10.0; // X extent (-5..+5)
const Y_SCALE = 0.058; // Natural vertical relief matching bundle transform (0.055–0.058)
const SKIRT_BOTTOM = -0.24;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Hydrographic bathymetry ramp for the lake basin (480.45–487.2 m)
const LAKE_STOPS = [
  { e: 480.45, rgb: hexToRgb('#0F4C5C') }, // Deepest eastern pocket
  { e: 482.20, rgb: hexToRgb('#3E7E8B') }, // Lower bed
  { e: 484.00, rgb: hexToRgb('#8EB0A5') }, // Mid drawdown zone
  { e: 485.80, rgb: hexToRgb('#E2D7BA') }, // Upper alluvium
  { e: 487.20, rgb: hexToRgb('#C69B6D') }, // Shoreline rim / bund toe
];

// Muted topographic olive/limestone ramp for surrounding hills (487.2–505.4 m)
const LAND_STOPS = [
  { e: 487.20, rgb: hexToRgb('#C7CCB8') },
  { e: 493.00, rgb: hexToRgb('#B4BBA4') },
  { e: 499.00, rgb: hexToRgb('#9EA391') },
  { e: 505.50, rgb: hexToRgb('#888D7F') },
];

function sampleRamp(stops, elev) {
  if (elev <= stops[0].e) return stops[0].rgb.slice();
  const last = stops[stops.length - 1];
  if (elev >= last.e) return last.rgb.slice();
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (elev >= a.e && elev <= b.e) {
      const f = (elev - a.e) / (b.e - a.e);
      return [
        a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f,
        a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f,
        a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f,
      ];
    }
  }
  return last.rgb.slice();
}

function sampleElevationRGB(elev, inLake) {
  if (inLake || elev < 487.05) {
    return sampleRamp(LAKE_STOPS, elev);
  }
  return sampleRamp(LAND_STOPS, elev);
}

function elevToY(elev) {
  return (elev - BASE_ELEV_M) * Y_SCALE;
}

function createTerrainTexture(heights, mask, W, H, options) {
  const { showContours, showShoreline, partialMode } = options;
  const scale = 3; // 780×561 crisp contour canvas texture
  const tw = W * scale;
  const th = H * scale;
  const canvas = document.createElement('canvas');
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(tw, th);
  const px = img.data;

  const sampleH = (u, v) => {
    const gx = THREE.MathUtils.clamp(u * (W - 1), 0, W - 1.001);
    const gy = THREE.MathUtils.clamp(v * (H - 1), 0, H - 1.001);
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const h00 = heights[y0 * W + x0];
    const h10 = heights[y0 * W + x0 + 1];
    const h01 = heights[(y0 + 1) * W + x0];
    const h11 = heights[(y0 + 1) * W + x0 + 1];
    return (h00 + (h10 - h00) * fx) * (1 - fy) + (h01 + (h11 - h01) * fx) * fy;
  };

  const sampleMask = (u, v) => {
    const gx = THREE.MathUtils.clamp(Math.round(u * (W - 1)), 0, W - 1);
    const gy = THREE.MathUtils.clamp(Math.round(v * (H - 1)), 0, H - 1);
    return mask[gy * W + gx] > 0;
  };

  const subCol = [62, 102, 118];
  const cutoffCol = [179, 75, 48];

  for (let y = 0; y < th; y++) {
    const v = y / (th - 1);
    for (let x = 0; x < tw; x++) {
      const u = x / (tw - 1);
      const h = sampleH(u, v);
      const inLake = sampleMask(u, v);
      let [r, g, b] = sampleElevationRGB(h, inLake);

      // Partially filled acquisition state: desaturate optical-occluded submerged bed
      if (partialMode && inLake) {
        if (h < OPTICAL_CUTOFF) {
          const hatch = ((x + y) % 10 < 2) ? 0.24 : 0.0;
          const m = 0.56 + hatch;
          r = r * (1 - m) + subCol[0] * m;
          g = g * (1 - m) + subCol[1] * m;
          b = b * (1 - m) + subCol[2] * m;
        } else if (Math.abs(h - OPTICAL_CUTOFF) < 0.085) {
          r = r * 0.1 + cutoffCol[0] * 0.9;
          g = g * 0.1 + cutoffCol[1] * 0.9;
          b = b * 0.1 + cutoffCol[2] * 0.9;
        }
      }

      // Crisp 0.5 m bathymetric contours inside the lake + 2.0 m contours on outer ridges
      if (showContours) {
        const hR = sampleH(Math.min(1, u + 1 / tw), v);
        const hD = sampleH(u, Math.min(1, v + 1 / th));
        const step = inLake ? CONTOUR_STEP : 2.5;
        const b0 = Math.floor(h / step);
        const bR = Math.floor(hR / step);
        const bD = Math.floor(hD / step);
        if (b0 !== bR || b0 !== bD) {
          const isMajor = inLake ? (b0 % 2 === 0) : true;
          const alpha = inLake ? (isMajor ? 0.44 : 0.24) : 0.22;
          r = r * (1 - alpha) + 21 * alpha;
          g = g * (1 - alpha) + 32 * alpha;
          b = b * (1 - alpha) + 40 * alpha;
        }
      }

      // Exact Shamirpet Lake shoreline polygon ink line (matches Figs. 5 & 6)
      if (showShoreline) {
        const mR = sampleMask(Math.min(1, u + 1.5 / tw), v);
        const mD = sampleMask(u, Math.min(1, v + 1.5 / th));
        if (inLake !== mR || inLake !== mD) {
          r = 21;
          g = 32;
          b = 40;
        }
      }

      const idx = (y * tw + x) * 4;
      px[idx] = THREE.MathUtils.clamp(Math.round(r), 0, 255);
      px[idx + 1] = THREE.MathUtils.clamp(Math.round(g), 0, 255);
      px[idx + 2] = THREE.MathUtils.clamp(Math.round(b), 0, 255);
      px[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildCutawaySkirts(heights, W, H, worldD) {
  const positions = [];
  const colors = [];
  const cTop = new THREE.Color('#BFC5B7');
  const cBot = new THREE.Color('#9AA296');

  const pushQuad = (x0, y0, z0, x1, y1, z1) => {
    positions.push(
      x0, y0, z0, x0, SKIRT_BOTTOM, z0, x1, y1, z1,
      x1, y1, z1, x0, SKIRT_BOTTOM, z0, x1, SKIRT_BOTTOM, z1
    );
    colors.push(
      cTop.r, cTop.g, cTop.b, cBot.r, cBot.g, cBot.b, cTop.r, cTop.g, cTop.b,
      cTop.r, cTop.g, cTop.b, cBot.r, cBot.g, cBot.b, cBot.r, cBot.g, cBot.b
    );
  };

  for (let i = 0; i < W - 1; i++) {
    const x0 = (i / (W - 1) - 0.5) * WORLD_W;
    const x1 = ((i + 1) / (W - 1) - 0.5) * WORLD_W;
    pushQuad(x0, elevToY(heights[(H - 1) * W + i]), 0.5 * worldD, x1, elevToY(heights[(H - 1) * W + i + 1]), 0.5 * worldD);
  }
  for (let i = W - 1; i > 0; i--) {
    const x0 = (i / (W - 1) - 0.5) * WORLD_W;
    const x1 = ((i - 1) / (W - 1) - 0.5) * WORLD_W;
    pushQuad(x0, elevToY(heights[i]), -0.5 * worldD, x1, elevToY(heights[i - 1]), -0.5 * worldD);
  }
  for (let j = H - 1; j > 0; j--) {
    const z0 = (j / (H - 1) - 0.5) * worldD;
    const z1 = ((j - 1) / (H - 1) - 0.5) * worldD;
    pushQuad(0.5 * WORLD_W, elevToY(heights[j * W + W - 1]), z0, 0.5 * WORLD_W, elevToY(heights[(j - 1) * W + W - 1]), z1);
  }
  for (let j = 0; j < H - 1; j++) {
    const z0 = (j / (H - 1) - 0.5) * worldD;
    const z1 = ((j + 1) / (H - 1) - 0.5) * worldD;
    pushQuad(-0.5 * WORLD_W, elevToY(heights[j * W]), z0, -0.5 * WORLD_W, elevToY(heights[(j + 1) * W]), z1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide })
  );
}

/**
 * Masked water mesh strictly clipped to the real Shamirpet Lake polygon!
 * (So translucent water never spills onto the outer watershed terrain!)
 */
function buildLakeWaterMesh(mask, W, H, worldD) {
  const geo = new THREE.PlaneGeometry(WORLD_W, worldD, W - 1, H - 1);
  geo.rotateX(-Math.PI / 2);
  const idx = geo.index.array;
  const kept = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t];
    const b = idx[t + 1];
    const c = idx[t + 2];
    if (mask[a] || mask[b] || mask[c]) {
      kept.push(a, b, c);
    }
  }
  geo.setIndex(kept);
  const mat = new THREE.MeshStandardMaterial({
    color: '#0F4C5C',
    roughness: 0.2,
    metalness: 0.06,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
  return mesh;
}

function buildEchoSounderPoints(heights, mask, W, H, worldD) {
  const pts = [];
  for (let j = 2; j < H - 2; j += 4) {
    for (let i = 2; i < W - 2; i += 4) {
      const k = j * W + i;
      if (!mask[k]) continue;
      const h = heights[k];
      if (h < OPTICAL_CUTOFF - 0.05) {
        const x = (i / (W - 1) - 0.5) * WORLD_W;
        const z = (j / (H - 1) - 0.5) * worldD;
        pts.push(x, elevToY(h) + 0.04, z);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xB34B30, size: 0.085, sizeAttenuation: true, transparent: true, opacity: 0.92 })
  );
}

/**
 * Compute real Elevation–Area–Capacity table straight from the smoothed
 * Shamirpet Lake elevation grid across all three volumetric formulations.
 */
function computeEACTable(heights, mask, cellAreaM2) {
  const levels = [];
  for (let e = SLIDER_MIN; e <= SLIDER_MAX + 0.001; e += 0.5) {
    const elev = Number(e.toFixed(1));
    let wet = 0;
    let volM3 = 0;
    for (let k = 0; k < heights.length; k++) {
      if (!mask[k]) continue;
      if (heights[k] < elev) {
        wet++;
        volM3 += (elev - heights[k]) * cellAreaM2;
      }
    }
    levels.push({
      elev,
      areaHa: (wet * cellAreaM2) / 10000,
      gridMCM: volM3 / 1e6,
      frustumMCM: 0,
      trapMCM: 0,
    });
  }

  // Anchor contour integrations to Grid-Based dead storage at 481.0 m so curves compare fairly above 481 m
  levels[0].frustumMCM = levels[0].gridMCM;
  levels[0].trapMCM = levels[0].gridMCM;
  for (let i = 1; i < levels.length; i++) {
    const dh = levels[i].elev - levels[i - 1].elev;
    const A1 = levels[i - 1].areaHa * 10000;
    const A2 = levels[i].areaHa * 10000;
    const dF = ((dh / 3) * (A1 + A2 + Math.sqrt(Math.max(0, A1 * A2)))) / 1e6;
    const dT = ((dh / 2) * (A1 + A2)) / 1e6;
    levels[i].frustumMCM = levels[i - 1].frustumMCM + dF;
    levels[i].trapMCM = levels[i - 1].trapMCM + dT;
  }
  return levels;
}

function interpTable(table, elev, key) {
  if (elev <= table[0].elev) return table[0][key];
  const last = table[table.length - 1];
  if (elev >= last.elev) return last[key];
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (elev >= a.elev && elev <= b.elev) {
      const f = (elev - a.elev) / (b.elev - a.elev);
      return a[key] + (b[key] - a[key]) * f;
    }
  }
  return last[key];
}

function renderEACChart(svgEl, table, currentElev, activeMethod, onSelectElev) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 360;
  const H = 190;
  const pad = { l: 42, r: 16, t: 22, b: 30 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const maxArea = 450;
  const maxVol = 13.5;

  const yOf = (elev) => pad.t + (1 - (elev - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * ph;
  const xVol = (vol) => pad.l + (vol / maxVol) * pw;
  const xArea = (area) => pad.l + (area / maxArea) * pw;

  svgEl.innerHTML = '';
  const mk = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  for (let e = SLIDER_MIN; e <= SLIDER_MAX; e += 1) {
    const y = yOf(e);
    svgEl.appendChild(mk('line', { x1: pad.l, x2: W - pad.r, y1: y, y2: y, stroke: '#DCE1DC', 'stroke-width': 1 }));
    const t = mk('text', { x: pad.l - 6, y: y + 3, 'text-anchor': 'end', fill: '#56646E', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 9 });
    t.textContent = e.toFixed(0);
    svgEl.appendChild(t);
  }

  for (let i = 0; i <= 4; i++) {
    const v = (maxVol * i) / 4;
    const t = mk('text', { x: xVol(v), y: H - 14, 'text-anchor': 'middle', fill: '#0F4C5C', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 8.5 });
    t.textContent = v.toFixed(v >= 10 ? 1 : 1);
    svgEl.appendChild(t);
  }
  const vLbl = mk('text', { x: pad.l + pw / 2, y: H - 2, 'text-anchor': 'middle', fill: '#0F4C5C', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 8.5 });
  vLbl.textContent = 'Capacity (MCM)';
  svgEl.appendChild(vLbl);

  for (let i = 0; i <= 3; i++) {
    const a = (maxArea * i) / 3;
    const t = mk('text', { x: xArea(a), y: 12, 'text-anchor': 'middle', fill: '#4F6B4E', 'font-family': 'IBM Plex Mono, monospace', 'font-size': 8.5 });
    t.textContent = `${Math.round(a)} ha`;
    svgEl.appendChild(t);
  }

  svgEl.appendChild(mk('rect', { x: pad.l, y: pad.t, width: pw, height: ph, fill: 'none', stroke: '#BFC7C1', 'stroke-width': 1 }));

  const activeKey = activeMethod === 'grid' ? 'gridMCM' : activeMethod === 'frustum' ? 'frustumMCM' : 'trapMCM';
  const gridPath = table.map((r, i) => `${i === 0 ? 'M' : 'L'}${xVol(r.gridMCM).toFixed(1)},${yOf(r.elev).toFixed(1)}`).join(' ');
  const activePath = table.map((r, i) => `${i === 0 ? 'M' : 'L'}${xVol(r[activeKey]).toFixed(1)},${yOf(r.elev).toFixed(1)}`).join(' ');
  const areaPath = table.map((r, i) => `${i === 0 ? 'M' : 'L'}${xArea(r.areaHa).toFixed(1)},${yOf(r.elev).toFixed(1)}`).join(' ');

  if (activeMethod !== 'grid') {
    svgEl.appendChild(mk('path', { d: gridPath, fill: 'none', stroke: '#7D9AA4', 'stroke-width': 1.3, 'stroke-dasharray': '3,2' }));
  }
  svgEl.appendChild(mk('path', { d: areaPath, fill: 'none', stroke: '#4F6B4E', 'stroke-width': 1.9 }));
  svgEl.appendChild(mk('path', { d: activePath, fill: 'none', stroke: '#0F4C5C', 'stroke-width': 2.2 }));

  const cy = yOf(currentElev);
  const curVol = interpTable(table, currentElev, activeKey);
  const curArea = interpTable(table, currentElev, 'areaHa');

  svgEl.appendChild(mk('line', { x1: pad.l, x2: W - pad.r, y1: cy, y2: cy, stroke: '#152028', 'stroke-width': 1, 'stroke-dasharray': '2,2' }));
  svgEl.appendChild(mk('circle', { cx: xVol(curVol), cy, r: 3.8, fill: '#0F4C5C', stroke: '#FFFFFF', 'stroke-width': 1.2 }));
  svgEl.appendChild(mk('circle', { cx: xArea(curArea), cy, r: 3.8, fill: '#4F6B4E', stroke: '#FFFFFF', 'stroke-width': 1.2 }));

  const hit = mk('rect', { x: pad.l, y: pad.t, width: pw, height: ph, fill: 'transparent' });
  hit.addEventListener('click', (ev) => {
    const rect = svgEl.getBoundingClientRect();
    const py = ((ev.clientY - rect.top) / rect.height) * H;
    const norm = 1 - THREE.MathUtils.clamp((py - pad.t) / ph, 0, 1);
    onSelectElev(Math.round((SLIDER_MIN + norm * (SLIDER_MAX - SLIDER_MIN)) * 20) / 20);
  });
  svgEl.appendChild(hit);
}

export async function initTank3D() {
  const wrap = document.getElementById('tank-canvas-wrap');
  const loadingEl = document.getElementById('dem-loading');
  const fallbackEl = document.getElementById('webgl-fallback');
  const slider = document.getElementById('water-elev-slider');
  const elevValueEl = document.getElementById('water-elev-value');
  const readoutArea = document.getElementById('readout-area');
  const readoutVol = document.getElementById('readout-vol');
  const readoutDelta = document.getElementById('readout-delta');
  const hudTag = document.getElementById('hud-tag');
  const viewportStatus = document.getElementById('viewport-status');
  const methodNote = document.getElementById('method-note');
  const eacSvg = document.getElementById('eac-svg');
  const contoursChk = document.getElementById('toggle-contours');
  const shorelineChk = document.getElementById('toggle-shoreline');
  const zoomBtn = document.getElementById('btn-toggle-zoom');
  const resetBtn = document.getElementById('btn-reset-view');
  const methodBtns = document.querySelectorAll('[data-method]');
  const acqBtns = document.querySelectorAll('[data-acq]');

  if (!wrap || !slider || !eacSvg) return;

  let meta, heights, mask;
  try {
    const [metaRes, demRes, maskRes] = await Promise.all([
      fetch('./assets/shamirpet/shamirpet_metadata.json'),
      fetch('./assets/shamirpet/shamirpet_dem_smooth.f32'),
      fetch('./assets/shamirpet/shamirpet_mask.u8'),
    ]);
    if (!metaRes.ok || !demRes.ok || !maskRes.ok) throw new Error('Failed to load Shamirpet DEM assets');
    meta = await metaRes.json();
    heights = new Float32Array(await demRes.arrayBuffer());
    mask = new Uint8Array(await maskRes.arrayBuffer());
  } catch (err) {
    console.warn('Could not load Shamirpet DEM:', err);
    if (loadingEl) loadingEl.textContent = 'Could not load Shamirpet Lake elevation grid.';
    return;
  }

  const W = meta.grid.width;
  const H = meta.grid.height;
  const cellAreaM2 = meta.grid.cell_size_m[0] * meta.grid.cell_size_m[1];
  const worldD = WORLD_W * (meta.real_extent_m.north_south / meta.real_extent_m.east_west);
  const eacTable = computeEACTable(heights, mask, cellAreaM2);

  const state = {
    elev: Number(slider.value),
    method: 'grid',
    acq: 'dry',
    showContours: contoursChk ? contoursChk.checked : true,
    showShoreline: shorelineChk ? shorelineChk.checked : true,
    zoomEnabled: false,
    inView: true,
  };

  let scene, camera, renderer, controls, terrainMesh, waterMesh, echoPoints;
  let terrainTex = null;
  let timer = null;
  let hasWebGL = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const METHOD_LABELS = {
    grid: 'Grid-Based Integration',
    frustum: 'Conic Frustum',
    trapezoidal: 'Trapezoidal Rule',
  };

  const METHOD_NOTES = {
    grid: 'Computed live from the real 260×187 Shamirpet Lake elevation grid. Grid-based integration sums every wet cell depth directly across the lightly smoothed bed.',
    frustum: 'Conic Frustum (Modified Prismoidal) computes volume from consecutive 0.5 m contour areas above the 481.0 m dead-storage baseline.',
    trapezoidal: 'Trapezoidal Rule averages adjacent 0.5 m contour areas. On Shamirpet’s broad basin, all three methods closely agree (see Fig. 7).',
  };

  function updateUIAndMetrics() {
    const activeKey = state.method === 'grid' ? 'gridMCM' : state.method === 'frustum' ? 'frustumMCM' : 'trapMCM';
    const areaHa = interpTable(eacTable, state.elev, 'areaHa');
    const gridVol = interpTable(eacTable, state.elev, 'gridMCM');
    const vol = interpTable(eacTable, state.elev, activeKey);
    const pctDiff = gridVol > 0.05 ? ((vol - gridVol) / gridVol) * 100 : 0;

    if (elevValueEl) elevValueEl.textContent = `${state.elev.toFixed(2)} m`;
    if (readoutArea) readoutArea.textContent = `${areaHa.toFixed(1)} ha`;
    if (readoutVol) readoutVol.textContent = `${vol.toFixed(2)} MCM`;
    if (readoutDelta) {
      readoutDelta.textContent = state.method === 'grid'
        ? 'Baseline'
        : `${pctDiff >= 0 ? '+' : ''}${pctDiff.toFixed(2)}%`;
    }

    if (hudTag) {
      const acqTxt = state.acq === 'dry' ? '' : ' · Echo cutoff 483.2 m';
      hudTag.innerHTML = `<strong>Shamirpet Lake</strong> <span class="mono">${state.elev.toFixed(2)} m MSL</span> — ${METHOD_LABELS[state.method]}${acqTxt}`;
    }

    if (viewportStatus) {
      viewportStatus.textContent = state.acq === 'dry'
        ? 'Dry Bed — Full Optical Stereo DSM'
        : 'Partially Filled — Optical Cutoff (483.2 m) + Echo-Sounder Zone';
    }

    if (methodNote) {
      methodNote.textContent = METHOD_NOTES[state.method];
      methodNote.className = state.method === 'grid' ? 'method-note method-note--water' : 'method-note';
    }

    renderEACChart(eacSvg, eacTable, state.elev, state.method, (newElev) => {
      state.elev = newElev;
      slider.value = String(newElev);
      syncSceneState();
      updateUIAndMetrics();
    });
  }

  function rebuildTexture() {
    if (!terrainMesh) return;
    const nextTex = createTerrainTexture(heights, mask, W, H, {
      showContours: state.showContours,
      showShoreline: state.showShoreline,
      partialMode: state.acq === 'partial',
    });
    terrainMesh.material.map = nextTex;
    terrainMesh.material.needsUpdate = true;
    if (terrainTex) terrainTex.dispose();
    terrainTex = nextTex;
  }

  function syncSceneState() {
    if (!hasWebGL) return;
    waterMesh.position.y = elevToY(state.elev);
    waterMesh.visible = state.elev > SLIDER_MIN - 0.01;
    echoPoints.visible = state.acq === 'partial';
    renderer.render(scene, camera);
  }

  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) throw new Error('WebGL unavailable');

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    wrap.insertBefore(renderer.domElement, wrap.firstChild);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#E9ECE7');

    camera = new THREE.PerspectiveCamera(32, wrap.clientWidth / Math.max(1, wrap.clientHeight), 0.1, 100);
    const defaultPos = new THREE.Vector3(-1.1, 10.8, 13.6);
    const defaultTarget = new THREE.Vector3(0.0, 0.35, 0.0);
    camera.position.copy(defaultPos);

    // Clear daylight hydrographic shading
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#D8DDD4', 1.25));

    const sun = new THREE.DirectionalLight('#FFFDF8', 1.35);
    sun.position.set(-7.5, 11.0, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 28;
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#D3E0E6', 0.55);
    fill.position.set(8, 6, -6);
    scene.add(fill);

    // Real 260×187 Shamirpet Lake terrain mesh
    const terrainGeo = new THREE.PlaneGeometry(WORLD_W, worldD, W - 1, H - 1);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let k = 0; k < W * H; k++) {
      pos.setY(k, elevToY(heights[k]));
    }
    terrainGeo.computeVertexNormals();
    terrainGeo.computeBoundingSphere();

    terrainTex = createTerrainTexture(heights, mask, W, H, {
      showContours: state.showContours,
      showShoreline: state.showShoreline,
      partialMode: state.acq === 'partial',
    });

    terrainMesh = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({ map: terrainTex, roughness: 0.94, metalness: 0.0 })
    );
    terrainMesh.castShadow = true;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Solid cutaway plate skirts
    scene.add(buildCutawaySkirts(heights, W, H, worldD));

    // Polygon-clipped real Shamirpet water surface
    waterMesh = buildLakeWaterMesh(mask, W, H, worldD);
    waterMesh.position.y = elevToY(state.elev);
    scene.add(waterMesh);

    // Echo-sounder sounding points inside optical cutoff zone
    echoPoints = buildEchoSounderPoints(heights, mask, W, H, worldD);
    echoPoints.visible = false;
    scene.add(echoPoints);

    // OrbitControls — zoom disabled by default
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 26.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.copy(defaultTarget);
    controls.update();

    resetBtn?.addEventListener('click', () => {
      camera.position.copy(defaultPos);
      controls.target.copy(defaultTarget);
      controls.update();
      renderer.render(scene, camera);
    });

    zoomBtn?.addEventListener('click', () => {
      state.zoomEnabled = !state.zoomEnabled;
      controls.enableZoom = state.zoomEnabled;
      zoomBtn.setAttribute('aria-pressed', String(state.zoomEnabled));
      zoomBtn.textContent = state.zoomEnabled ? 'Lock Zoom' : 'Enable Zoom';
      renderer.domElement.classList.toggle('zoom-enabled', state.zoomEnabled);
    });

    timer = new Timer();
    timer.connect(document);

    const animate = () => {
      if (!state.inView) return;
      timer.update();
      controls.update(timer.getDelta());
      // Subtle specular shimmer via opacity breathing unless reduced motion
      if (!reducedMotion && waterMesh.visible) {
        const t = timer.getElapsed();
        waterMesh.material.opacity = 0.69 + 0.04 * Math.sin(t * 1.4);
      }
      renderer.render(scene, camera);
    };

    const startLoop = () => renderer.setAnimationLoop(animate);
    const stopLoop = () => renderer.setAnimationLoop(null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          state.inView = entry.isIntersecting;
          if (state.inView) startLoop();
          else stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    });
    ro.observe(wrap);

    hasWebGL = true;
    if (loadingEl) loadingEl.hidden = true;
    syncSceneState();
    startLoop();
  } catch (err) {
    console.warn('3D DSM fallback activated:', err);
    if (loadingEl) loadingEl.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
  }

  // Bind controls
  slider.addEventListener('input', () => {
    state.elev = Number(slider.value);
    syncSceneState();
    updateUIAndMetrics();
  });

  contoursChk?.addEventListener('change', () => {
    state.showContours = contoursChk.checked;
    rebuildTexture();
    syncSceneState();
  });

  shorelineChk?.addEventListener('change', () => {
    state.showShoreline = shorelineChk.checked;
    rebuildTexture();
    syncSceneState();
  });

  methodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.method = btn.dataset.method;
      methodBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSceneState();
      updateUIAndMetrics();
    });
  });

  acqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.acq = btn.dataset.acq;
      acqBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      rebuildTexture();
      syncSceneState();
      updateUIAndMetrics();
    });
  });

  updateUIAndMetrics();
}
