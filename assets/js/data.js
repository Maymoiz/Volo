/* Volo — shared data and state (all simulated) */
window.Volo = window.Volo || {};

Volo.SHELLS = [
  { name:'LEO', r:0.30, speed:0.020, label:'160–2,000 km' },
  { name:'MEO', r:0.55, speed:0.011, label:'2,000–35,000 km' },
  { name:'GEO', r:0.82, speed:0.006, label:'35,786 km' }
];

Volo.NAMES = [
  'STARLINK-3302','ONEWEB-0198','COSMOS-2551 (DEB)','ISS (ZARYA)','LANDSAT-9',
  'GPS IIF-12','SENTINEL-2C','TIANGONG','FALCON9 R/B','GALILEO-24','NOAA-21',
  'INTELSAT-40e','DEBRIS FRAG-77Q','TERRA','HUBBLE'
];

Volo.QUEUE = [
  { name:'Falcon 9 · Starlink Group 12-4', site:'SLC-40, Cape Canaveral', t:'T-2h 14m' },
  { name:'Falcon 9 · Transporter-14', site:'SLC-4E, Vandenberg', t:'T-8h 40m' },
  { name:'Starship · Flight 12', site:'Starbase, Boca Chica', t:'T-1d 3h' },
  { name:'Electron · "Sensing the Storm"', site:'LC-1, Māhia', t:'T-2d 6h' }
];

Volo.LOG_TEMPLATES = [
  'Ephemeris update received · GPS constellation',
  'Shell handoff complete · LEO → MEO boundary',
  'De-orbit burn confirmed · COSMOS-2551 (DEB)',
  'New object cataloged · FRAG-77Q',
  'Conjunction screening complete · 0 new flags',
  'TLE refresh · 1,204 objects processed',
  'Maneuver plan filed · STARLINK-3302',
  'Ground station handover · Svalbard → Fairbanks'
];

/* Live state, updated by scope.js and read by panels.js */
Volo.state = {
  objects: [],
  riskPairs: []
};
