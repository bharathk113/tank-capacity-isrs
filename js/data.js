/**
 * Verified empirical data, dataset metadata, and BibTeX citation
 * extracted strictly from:
 * Kadapala, B.K.R., Abdul Hakeem, K., & Simhadri Rao, B. (2026).
 * "Capacity Estimation of Irrigation Tanks Using Geospatial Data."
 * Journal of the Indian Society of Remote Sensing.
 * DOI: 10.1007/s12524-026-02613-9
 */

export const PAPER_META = {
  journal: 'Journal of the Indian Society of Remote Sensing · Dec 2026',
  title: 'Capacity Estimation of Irrigation Tanks Using Geospatial Data',
  authors: 'Bharath Kumar Reddy Kadapala, Abdul Hakeem K., Simhadri Rao B.',
  affiliation: 'National Remote Sensing Centre (NRSC–ISRO), Hyderabad 500037, India',
  doi: '10.1007/s12524-026-02613-9',
  doiUrl: 'https://doi.org/10.1007/s12524-026-02613-9',
  fullPaperUrl: 'https://rdcu.be/ZJD9X8ezGVJa',
  received: '14 November 2025',
  accepted: '14 October 2026',
  published: '14 December 2026',
};

export const VALIDATION_STATS = {
  n: 4286,
  r2: 0.943,
  pValue: 'p < 2.2 × 10⁻¹⁶',
  rmse: 0.455,
  mae: 0.335,
  me: -0.022,
  slope: 0.982,
  slopeCI: '[0.975, 0.989]',
  intercept: 8.74,
  interceptCI: '[5.31, 12.17] m',
  tiePointsTarget: 125,
  tiePointsUnique: 213,
  pointSuccessRate: '100%',
  patternSuccessRate: '87.29%',
};

export const TABLE_1_DATASETS = [
  {
    type: 'VHR Satellite Stereo Imagery',
    description: '0.5 m spatial resolution (Panchromatic)',
    sensor: 'Pleiades-1A',
    date: '25 May 2020',
    application: 'DSM generation for Shamirpet, Majidpur, and Laxmapur tanks',
  },
  {
    type: 'UAV Optical Imagery',
    description: 'RGB imagery (2.66 cm/pixel GSD)',
    sensor: 'Milind-1 Drone (Canon PowerShot A3400 IS)',
    date: '05 Jun 2019',
    application: 'High-resolution DSM generation for Laxmapur tank',
  },
  {
    type: 'Bathymetric Survey Data',
    description: 'Dual-frequency echo sounder depth data with DGPS',
    sensor: 'Echo-sounder on Unmanned Surface Vessel (USV)',
    date: '23 Aug 2023',
    application: 'Independent validation of satellite-derived DSM (Poodur tank)',
  },
  {
    type: 'Ground Control Points (GCPs)',
    description: 'Precise geospatial coordinates (<0.5 m accuracy)',
    sensor: 'GAGAN GPS receivers',
    date: '05 Jun 2019',
    application: 'Georeferencing & photogrammetric accuracy control (26 GCPs)',
  },
];

export const TABLE_2_LAXMAPUR = [
  {
    elevation: '476.0',
    areaUav: '24.3',
    areaSat: '24.7',
    capUav: '0',
    capSat: '0',
    diff: '0',
    pct: '—',
  },
  {
    elevation: '476.5',
    areaUav: '29.1',
    areaSat: '28.9',
    capUav: '0.1338',
    capSat: '0.1342',
    diff: '−0.000351',
    pct: '−0.26%',
  },
  {
    elevation: '477.0',
    areaUav: '33.6',
    areaSat: '32.1',
    capUav: '0.2902',
    capSat: '0.2868',
    diff: '0.00332',
    pct: '1.16%',
  },
];

export const STUDY_TANKS = {
  shamirpet: {
    id: 'shamirpet',
    label: 'Shamirpet Lake',
    coords: '78.54°E–78.56°E · 17.60°N–17.62°N',
    state: 'Dry / near dead storage at acquisition',
    areaHa: '408.22 ha',
    catchment: '235 km²',
    depthRange: '481.0–487.0 m MSL (6.0 m)',
    contourInterval: '0.5 m',
    maxCapacity: '~13.1 MCM',
    rssUncertainty: '9.91% (conservative theoretical)',
    rssNote: 'Vertical component: 7.58% · Area component: 6.39% (P/A = 0.0049 m⁻¹)',
    thresholdStatus: 'Passes operational threshold',
    summary:
      'Shamirpet Lake is the largest waterbody evaluated in the Medchal–Malkajgiri district study area. Because the tank was largely exposed during the 25 May 2020 Pleiades-1A stereo pass, the 0.5 m panchromatic DSM captured both the gently sloping bed and surrounding embankment structures. Contours were extracted at 0.5 m intervals from 481.0 m to 487.0 m MSL; minor submerged pockets near the deepest eastern edge remained masked out below Minimum Drawdown Level (MDL).',
    keyFindings: [
      'Surface spread expands from ~65 ha near 481.0 m MSL to ~408 ha at 487.0 m MSL.',
      'Grid-based integration, conic frustum, and trapezoidal curves closely converge across all 0.5 m intervals.',
      'Large area and 6 m relief yield low perimeter-to-area ratio (0.0049 m⁻¹), suppressing boundary-induced area error.',
    ],
    figures: [
      {
        src: './assets/fig5_shamirpet_dsm.webp',
        width: 1600,
        height: 1069,
        caption: 'Fig. 5 — Pleiades-1A satellite DSM of Shamirpet Lake (438–566 m regional ramp).',
        alt: 'Pleiades-1A satellite digital surface model of Shamirpet Lake showing surrounding elevation and dry bed outline.',
      },
      {
        src: './assets/fig7_shamirpet_eac.webp',
        width: 1409,
        height: 1181,
        caption: 'Fig. 7 — Elevation–Area–Capacity (EAC) curve of Shamirpet Lake across 481–487 m MSL.',
        alt: 'Elevation Area Capacity curve for Shamirpet Lake comparing grid-based integration, frustum, and trapezoidal methods.',
      },
    ],
    showTable2: false,
  },
  majidpur: {
    id: 'majidpur',
    label: 'Majidpur Tank',
    coords: '78.543°E–78.544°E · 17.624°N–17.625°N',
    state: 'Dry / near dead storage at acquisition',
    areaHa: '0.62 ha',
    catchment: '0.3 km²',
    depthRange: '495.0–498.0 m MSL (3.0 m)',
    contourInterval: '0.5 m',
    maxCapacity: '~0.0079 MCM (~7,900 m³)',
    rssUncertainty: '22.25% (conservative theoretical)',
    rssNote: 'Vertical component: 15.17% · High P/A ratio: 0.063 m⁻¹',
    thresholdStatus: 'Below ≥ 1 ha threshold (flag)',
    summary:
      'Majidpur Tank serves as the lower-bound stress test for satellite stereo capacity estimation. At only 0.62 ha maximum spread and 0.3 km² catchment, it falls below the study’s recommended 1 ha operational area threshold. While the Pleiades-1A DSM resolved its 495.0–498.0 m MSL contours cleanly and residual water below MDL was negligible, its elevated perimeter-to-area ratio (0.063 m⁻¹) amplifies horizontal shoreline displacement errors caused by vertical DSM uncertainty.',
    keyFindings: [
      'Demonstrates why P/A ratio drives volumetric uncertainty on sub-hectare tanks.',
      'Vertical error component alone reaches 15.17% of the 3.0 m depth range.',
      'Establishes the empirical justification for the ≥ 1 ha / ≥ 2 m operational screening criteria.',
    ],
    figures: [
      {
        src: './assets/fig8_majidpur_dsm.webp',
        width: 1600,
        height: 1059,
        caption: 'Fig. 8 — Pleiades-1A satellite DSM of Majidpur Tank showing compact basin geometry.',
        alt: 'Pleiades-1A digital surface model of Majidpur Tank spanning roughly 90 meters across.',
      },
      {
        src: './assets/fig10_majidpur_eac.webp',
        width: 1418,
        height: 1186,
        caption: 'Fig. 10 — EAC curve of Majidpur Tank (495.0–498.0 m MSL, peak ~0.008 MCM).',
        alt: 'Elevation Area Capacity curve of Majidpur Tank from 495 to 498 meters MSL.',
      },
    ],
    showTable2: false,
  },
  laxmapur: {
    id: 'laxmapur',
    label: 'Laxmapur Tank',
    coords: '78.700°E–78.705°E · 17.670°N–17.675°N',
    state: 'Partially filled during satellite pass; dry during UAV survey',
    areaHa: '33.6 ha (UAV) / 32.1 ha (Sat) @ 477 m',
    catchment: '21.5 km²',
    depthRange: '471.0–477.5 m MSL (0.25 m UAV contours)',
    contourInterval: '0.25 m (UAV) · 0.5 m (Sat)',
    maxCapacity: '0.2902 MCM (UAV) vs 0.2868 MCM (Sat) @ 476–477 m',
    rssUncertainty: '1.16% empirical max diff (UAV vs Sat)',
    rssNote: 'Grid-based integration is +1.97% vs trapezoidal and +2.03% vs conic frustum at 477 m',
    thresholdStatus: 'Passes operational threshold',
    summary:
      'Laxmapur Tank provides the direct cross-platform validation between Pleiades-1A satellite stereo and high-resolution UAV photogrammetry (Milind-1 drone, 637 usable RGB frames at 100 m altitude, 2.66 cm/pixel GSD, 26 GAGAN GPS GCPs). Because local excavation pits create concave micro-topography across the dry bed, pixel-by-pixel grid-based surface integration captures ~2% more storage volume than contour-based conic frustum or trapezoidal approximations at 477.0 m MSL.',
    keyFindings: [
      'Cross-validation between UAV and satellite EAC curves across 476.0–477.0 m MSL yields −0.26% and 1.16% differences.',
      'Trapezoidal method overestimated capacity by only 0.07% relative to conic frustum at 477 m MSL.',
      'Grid-based surface integration yielded +1.97% (vs trapezoidal) and +2.03% (vs frustum) by preserving concave bed pits.',
    ],
    figures: [
      {
        src: './assets/fig14_laxmapur.webp',
        width: 1600,
        height: 698,
        caption: 'Fig. 14 — Laxmapur Tank UAV (a) orthomosaic and (b) high-resolution DSM (471–495 m MSL).',
        alt: 'Side-by-side UAV orthomosaic and digital surface model of Laxmapur Tank.',
      },
      {
        src: './assets/fig16_laxmapur_uav_eac.webp',
        width: 1495,
        height: 1012,
        caption: 'Fig. 16 — Laxmapur Tank UAV EAC curve (471.5–477.0 m MSL) comparing all three volume methods.',
        alt: 'UAV Elevation Area Capacity curve for Laxmapur Tank illustrating higher volume from grid-based integration.',
      },
    ],
    showTable2: true,
  },
  poodur: {
    id: 'poodur',
    label: 'Poodur Tank',
    coords: 'Independent USV Bathymetric Validation Site',
    state: 'Submerged during echo-sounder survey (23 Aug 2023)',
    areaHa: 'Independent vertical accuracy benchmark',
    catchment: 'In-situ DGPS + Echo-sounder campaign',
    depthRange: '483.0–494.0 m MSL (sampled bed elevations)',
    contourInterval: 'Point-by-point transect validation',
    maxCapacity: 'N = 4,286 coincident sounding points',
    rssUncertainty: 'RMSE = 0.455 m · MAE = 0.335 m · ME = −0.022 m',
    rssNote: 'Regression slope 0.982 [0.975, 0.989] · Intercept 8.74 m [5.31, 12.17] · p < 2.2 × 10⁻¹⁶',
    thresholdStatus: 'Benchmark validation site',
    summary:
      'To independently assess absolute vertical accuracy of the Pleiades-1A satellite DSM without circular dependence on photogrammetric tie points, a dual-frequency echo-sounder (ECT D24 / ECS D24) paired with DGPS was mounted on an Unmanned Surface Vessel (USV) and surveyed across Poodur Tank on 23 August 2023. Comparing 4,286 coincident sounding points against the satellite DSM demonstrates near-unbiased bed elevation retrieval across ~11 m of elevation relief.',
    keyFindings: [
      'R² = 0.943 (p < 0.001) across 4,286 independent echo-sounder points.',
      'Near-zero mean error (ME = −0.022 m) confirms minimal systematic vertical bias.',
      'RMSE of 0.455 m represents the baseline σ_z parameter used in the RSS error propagation model.',
    ],
    figures: [
      {
        src: './assets/fig4_validation.webp',
        width: 1418,
        height: 1380,
        caption: 'Fig. 4 — Echo-sounder bathymetric elevations vs. Pleiades-1A satellite DSM (N = 4,286 points).',
        alt: 'Scatter density plot comparing satellite DSM elevation against echo-sounder measurements along the 1:1 reference line.',
      },
      {
        src: './assets/fig3_dsm.webp',
        width: 1600,
        height: 983,
        caption: 'Fig. 3 — Regional Pleiades-1A stereo DSM spanning the Medchal–Malkajgiri study tanks (438.29–566.08 m MSL).',
        alt: 'Regional digital surface model derived from Pleiades-1A stereo imagery marking Majidpur, Shamirpet, and Laxmapur tanks.',
      },
    ],
    showTable2: false,
  },
};

export const RSS_PRESETS = [
  {
    id: 'shamirpet',
    label: 'Shamirpet Lake',
    areaHa: 408.22,
    depthM: 6.0,
    rmseM: 0.455,
    note: 'Paper benchmark: P/A ≈ 0.0049 m⁻¹, mean slope ~2°, RSS ≈ 9.91%.',
  },
  {
    id: 'laxmapur',
    label: 'Laxmapur Tank',
    areaHa: 32.1,
    depthM: 5.5,
    rmseM: 0.455,
    note: 'Paper satellite extent at 477 m MSL (32.1 ha).',
  },
  {
    id: 'threshold',
    label: 'Operational Limit',
    areaHa: 1.0,
    depthM: 2.0,
    rmseM: 0.455,
    note: 'Minimum recommended tank: 1 ha, 2 m depth, 400 m perimeter (< 25% RSS).',
  },
  {
    id: 'majidpur',
    label: 'Majidpur Tank',
    areaHa: 0.62,
    depthM: 3.0,
    rmseM: 0.455,
    note: 'Paper stress-test: below 1 ha threshold; P/A = 0.063 m⁻¹, RSS ≈ 22.2%.',
  },
];

export const BIBTEX_CITATION = `@article{kadapala2026capacity,
  title   = {Capacity Estimation of Irrigation Tanks Using Geospatial Data},
  author  = {Kadapala, Bharath Kumar Reddy and Abdul Hakeem, K. and Simhadri Rao, B.},
  journal = {Journal of the Indian Society of Remote Sensing},
  year    = {2026},
  month   = {dec},
  doi     = {10.1007/s12524-026-02613-9},
  url     = {https://doi.org/10.1007/s12524-026-02613-9},
  note    = {National Remote Sensing Centre (NRSC--ISRO), Hyderabad 500037, India}
}`;
