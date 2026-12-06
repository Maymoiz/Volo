/* Volo — orbital scope canvas */
(function(){
  const V = Volo;
  const canvas = document.getElementById('scope');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sweepAngle = 0;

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
          if(!(objs[i].status === 'critical')) objs[i].status = s;
          if(!(objs[j].status === 'critical')) objs[j].status = s;
        }
      }
    }
    V.state.riskPairs = pairs;
  }

  function draw(){
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    ctx.clearRect(0,0,w,h);
    const cx = w/2, cy = h/2;
    const R = Math.min(w,h)/2 - 20;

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

    // center
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI*2);
    ctx.fillStyle = '#4FE3C1';
    ctx.fill();

    // sweep
    if(!reduceMotion) sweepAngle += 0.012;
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

    // objects
    V.state.objects.forEach(o => {
      if(!reduceMotion) o.angle += o.speed * 0.02;
      const { x, y } = pos(o, cx, cy, R);
      const color = o.status === 'critical' ? '#FF4D5E' : o.status === 'caution' ? '#F5A623' : '#4FE3C1';
      ctx.beginPath();
      ctx.arc(x, y, o.status === 'nominal' ? 3 : 4, 0, Math.PI*2);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = o.status === 'nominal' ? 4 : 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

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
