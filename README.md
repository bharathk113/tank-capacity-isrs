# Waterbody Capacity Estimation Study

Static scientific project website for:

> **Capacity Estimation of Irrigation Tanks Using Geospatial Data**  
> Bharath Kumar Reddy Kadapala, Abdul Hakeem K., Simhadri Rao B.  
> *Journal of the Indian Society of Remote Sensing*, December 2026  
> DOI: [10.1007/s12524-026-02613-9](https://doi.org/10.1007/s12524-026-02613-9)

- **Live Page:** [https://bharathk113.github.io/tank-capacity-isrs/](https://bharathk113.github.io/tank-capacity-isrs/)
- **Full Paper (View):** [https://rdcu.be/ZJD9X8ezGVJa](https://rdcu.be/ZJD9X8ezGVJa)

## Highlights
- **Vertical Accuracy:** `R² = 0.943` (`N = 4,286`, `p < 0.001`), `RMSE = 0.455 m`, `MAE = 0.335 m`, `ME = −0.022 m` against USV echo-sounder bathymetry at Poodur Tank.
- **Cross-Platform Agreement:** `1.16%` maximum volumetric difference between Pleiades-1A satellite stereo and UAV photogrammetric EAC curves at Laxmapur Tank (`476.0–477.0 m MSL`).
- **Operational Screening Threshold:** `≥ 1 ha` surface area and `≥ 2 m` maximum depth keeps conservative theoretical RSS volumetric uncertainty below `25%`.

## What's on the Page
- **Interactive 3D Lake Demo (`js/tank3d.js`):** An illustrative Three.js terrain demo with exaggerated vertical relief reconstructed from published figures of Shamirpet Lake, synced to a live Elevation–Area–Capacity (EAC) chart, contour/boundary toggles, volume-method switcher, and optical-cutoff demo mode. *(Demo only — not the raw full-resolution stereo DSM.)*
- **Study Area Tabs:** Shamirpet Lake, Majidpur Tank, Laxmapur Tank (including Table 2), and Poodur Tank validation figures with click-to-zoom lightbox.
- **Methodology & RSS Tool:** KaTeX-rendered volumetric and error-propagation equations (Eqs. 1–5) plus an interactive RSS uncertainty calculator.
- **Citation:** Copyable BibTeX block.

## Tech Stack
Zero build step — pure HTML5, CSS, and vanilla ES Modules:
- Three.js (`0.174.0`) via `esm.sh` importmap
- KaTeX via jsDelivr CDN
- Google Fonts (`Source Serif 4`, `Public Sans`, `IBM Plex Mono`)

## Local Preview
```powershell
python -m http.server 8080 --bind 127.0.0.1
```
Then open `http://127.0.0.1:8080/`.

## Repository Structure
```text
├── index.html
├── css/style.css
├── js/
│   ├── data.js
│   ├── main.js
│   └── tank3d.js
├── assets/
│   ├── *.webp
│   └── shamirpet/          # Demo 3D heightfield, mask, metadata
├── robots.txt
├── sitemap.xml
└── .nojekyll
```

> **Note:** The published article PDF is intentionally excluded via `.gitignore` and linked through the publisher's view-only link above. Figures displayed on the page are reproduced from the study with full citation and DOI attribution (`© Indian Society of Remote Sensing 2026`).

## Citation
```bibtex
@article{kadapala2026capacity,
  title   = {Capacity Estimation of Irrigation Tanks Using Geospatial Data},
  author  = {Kadapala, Bharath Kumar Reddy and Abdul Hakeem, K. and Simhadri Rao, B.},
  journal = {Journal of the Indian Society of Remote Sensing},
  year    = {2026},
  month   = {dec},
  doi     = {10.1007/s12524-026-02613-9},
  url     = {https://doi.org/10.1007/s12524-026-02613-9}
}
```
