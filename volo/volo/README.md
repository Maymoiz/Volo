# Volo

**An open-source Space Traffic Management project exploring orbital data and predictive orbital safety.**

Volo is a front-end prototype of an orbital traffic control dashboard. It simulates objects moving through LEO, MEO and GEO shells, screens them for close approaches (conjunctions), and shows alerts, a mock launch queue and a rolling traffic log.

> **Status:** v0.1 prototype. All data is simulated. Volo is not connected to any live tracking network and must not be used for real flight-safety decisions.

## Features

- Animated orbital scope with LEO, MEO and GEO shells
- Conjunction screening with nominal, caution and critical levels
- Live stats: tracked objects, active conjunctions, collision risk
- Mock launch queue and rolling traffic log
- Responsive layout, keyboard-focus styles, and reduced-motion support
- No build step and no dependencies

## Project structure

```
volo/
├── index.html
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── data.js     # shells, names, mock feeds, shared state
│       ├── scope.js    # canvas simulation and conjunction screening
│       ├── panels.js   # stats, alerts, queue, log
│       └── main.js     # entry point
├── LICENSE
└── README.md
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy with GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site will appear at `https://Maymoiz.github.io/REPO-NAME/`.

## Roadmap

- Ingest real TLE / orbital element data (for example from public catalogs)
- Propagate orbits with SGP4 instead of simple circular motion
- Probability-of-collision estimates for conjunctions
- Filters by shell, object type and risk level
- Predictive models for orbital safety

## Contributing

Issues and pull requests are welcome. Please open an issue first to discuss larger changes.

## License

MIT. See [LICENSE](LICENSE).
