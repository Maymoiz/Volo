/* Volo — orbital scope canvas (with rotating Earth) */
(function(){
  const V = Volo;
  const canvas = document.getElementById('scope');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sweepAngle = 0;
  let earthRot = -0.35; // starts with Africa roughly facing the viewer

  const EARTH_RADIUS = 0.13; // fraction of the scope radius

  // Rough continent centres: lon/lat in degrees, size relative to Earth radius
  const DEG = Math.PI / 180;
  const LAND = [
    { lon:  20, lat:   5, size: 0.34 }, // Africa
    { lon:  18, lat: -22, size: 0.20 }, // Southern Africa
    { lon:  15, lat:  50, size: 0.20 }, // Europe
    { lon:  90, lat:  48, size: 0.40 }, // Asia
    { lon:  78, lat:  22, size: 0.18 }, // India
    { lon: 110, lat:   5, size: 0.14 }, // South-east Asia
    { lon:-100, lat:  45, size: 0.36 }, // North America
    { lon: -60, lat: -15, size: 0.30 }, // South America
    { lon: 135, lat: -25, size: 0.20 }, // Australia
    { lon:   0, lat: -82, size: 0.30 }  // Antarctica
  ];

  function resize(){
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function initObjects(){
    const objects = [];
    let id = 0;
    V.SHELLS.forEach((shell, si) => {
      const count = si === 0 ? 9 : si === 1 ? 5 : 4;
      for(let i=0;i<count;i++){
        objects.push({
          id,
          shell: si,
          angle: Math.random()*Math.PI*2,
          speed: shell.speed * (0.7 + Math.random()*0.6) * (Math.random() < 0.5 ? 1 : -1),
          name: V.NAMES[id % V.NAMES.length] + (id >= V.NAMES.length ? '-'+id : ''),
          status: 'nominal'
        });
        id++;
      }
    });
    V.state.objects = objects;
  }

  function pos(o, cx, cy, R){
    const r = R * V.SHELLS[o.shell].r;
    return { x: cx + Math.cos(o.angle)*r, y: cy + Math.sin(o.angle)*r*0.55 };
  }

  function updateRisk(cx, cy, R){
    const objs = V.state.objects;
    const pairs = [];
    objs.forEach(o => o.status = 'nominal');
    for(let i=0;i<objs.length;i++){
      for(let j=i+1;j<objs.length;j++){
        if(objs[i].shell !== objs[j].shell) continue;
        const a = pos(objs[i],cx,cy,R), b = pos(objs[j],cx,cy,R);
        const d = Math.hypot(a.x-b.x, a.y-b.y);
        if(d < 26){
          pairs.push({ a:objs[i], b:objs[j], d, ax:a.x, ay:a.y, bx:b.x, by:b.y });
          const s = d < 14 ? 'critical' : 'caution';
          if(objs[i].status !== 'critical') objs[i].status = s;
          if(objs[j].status !== 'critical') objs[j].status = s;
        }
      }
    }
    V.state.riskPairs = pairs;
  }

  function drawEarth(cx, cy, r){
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.clip();

    // ocean
    const ocean = ctx.createRadialGradient(cx - r*0.35, cy - r*0.35, r*0.1, cx, cy, r);
    ocean.addColorStop(0, '#1D5B6E');
    ocean.addColorStop(1, '#09182B');
    ctx.fillStyle = ocean;
    ctx.fillRect(cx - r, cy - r, r*2, r*2);

    // latitude lines
    ctx.strokeStyle = 'rgba(79,227,193,0.14)';
    ctx.lineWidth = 0.7;
    [-60,-30,0,30,60].forEach(lat => {
      const y = cy - r*Math.sin(lat*DEG);
      const rx = r*Math.cos(lat*DEG);
      ctx.beginPath(); ctx.moveTo(cx-rx, y); ctx.lineTo(cx+rx, y); ctx.stroke();
    });

    // longitude lines (rotate with the planet)
    for(let k=0;k<6;k++){
      const lon = earthRot + k*Math.PI/6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(Math.sin(lon))*r, r, 0, 0, Math.PI*2);
      ctx.stroke();
    }

    // land masses, only on the visible hemisphere
    ctx.fillStyle = 'rgba(79,227,193,0.55)';
    LAND.forEach(l => {
      const lat = l.lat*DEG;
      const lon = l.lon*DEG + earthRot;
      const depth = Math.cos(lat)*Math.cos(lon);
      if(depth <= 0) return;
      const x = cx + r*Math.cos(lat)*Math.sin(lon);
      const y = cy - r*Math.sin(lat);
      const rr = r*l.size*(0.45 + 0.55*depth);
      ctx.beginPath();
      ctx.ellipse(x, y, rr*(0.5 + 0.5*depth), rr, 0, 0, Math.PI*2);
      ctx.fill();
    });

    // night-side shading for depth
    const shade = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    shade.addColorStop(0, 'rgba(10,14,23,0)');
    shade.addColorStop(0.55, 'rgba(10,14,23,0.15)');
    shade.addColorStop(1, 'rgba(10,14,23,0.7)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - r, cy - r, r*2, r*2);
    ctx.restore();

    // atmosphere rim
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(79,227,193,0.7)';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#4FE3C1';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function drawObject(o, cx, cy, R){
    const { x, y } = pos(o, cx, cy, R);
    const color = o.status === 'critical' ? '#FF4D5E' : o.status === 'caution' ? '#F5A623' : '#4FE3C1';
    ctx.beginPath();
    ctx.arc(x, y, o.status === 'nominal' ? 3 : 4, 0, Math.PI*2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = o.status === 'nominal' ? 4 : 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function draw(){
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    ctx.clearRect(0,0,w,h);
    const cx = w/2, cy = h/2;
    const R = Math.min(w,h)/2 - 20;

    // advance the simulation
    if(!reduceMotion){
      sweepAngle += 0.012;
      earthRot += 0.004;
      V.state.objects.forEach(o => o.angle += o.speed * 0.02);
    }

    // shell rings + labels
    V.SHELLS.forEach(shell => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, R*shell.r, R*shell.r*0.55, 0, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(79,227,193,0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(124,138,174,0.8)';
      ctx.fillText(shell.name, cx + 6, cy - R*shell.r*0.55 - 4);
    });

    // crosshair
    ctx.strokeStyle = 'rgba(124,138,174,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx-R,cy); ctx.lineTo(cx+R,cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx,cy-R*0.55); ctx.lineTo(cx,cy+R*0.55); ctx.stroke();

    // radar sweep
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, sweepAngle - 0.5, sweepAngle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(79,227,193,0.08)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle)*R, cy + Math.sin(sweepAngle)*R*0.55);
    ctx.strokeStyle = 'rgba(79,227,193,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    updateRisk(cx, cy, R);

    // conjunction lines
    V.state.riskPairs.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(p.ax,p.ay); ctx.lineTo(p.bx,p.by);
      ctx.strokeStyle = p.d < 14 ? 'rgba(255,77,94,0.7)' : 'rgba(245,166,35,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // far side of each orbit (behind Earth) -> Earth -> near side (in front)
    const objs = V.state.objects;
    objs.filter(o => Math.sin(o.angle) < 0).forEach(o => drawObject(o, cx, cy, R));
    drawEarth(cx, cy, R * EARTH_RADIUS);
    objs.filter(o => Math.sin(o.angle) >= 0).forEach(o => drawObject(o, cx, cy, R));

    if(V.onFrame) V.onFrame();
    requestAnimationFrame(draw);
  }

  V.scope = {
    start(){
      initObjects();
      resize();
      window.addEventListener('resize', resize);
      draw();
    }
  };
})();