/* Volo — side panels: stats, alerts, launch queue, traffic log */
(function(){
  const V = Volo;
  const $ = id => document.getElementById(id);

  function updateStats(){
    const objs = V.state.objects;
    const critical = objs.filter(o => o.status === 'critical').length;
    const caution = objs.filter(o => o.status === 'caution').length;
    $('stat-objects').textContent = objs.length;
    $('stat-conj').textContent = V.state.riskPairs.length;
    const risk = $('stat-risk');
    risk.textContent = critical > 0 ? 'HIGH' : caution > 0 ? 'ELEVATED' : 'NOMINAL';
    risk.className = 'stat-value ' + (critical > 0 ? 'red' : caution > 0 ? 'amber' : 'teal');
  }

  let lastAlertUpdate = 0;
  function refreshAlerts(){
    const now = Date.now();
    if(now - lastAlertUpdate < 2500) return;
    lastAlertUpdate = now;
    const pairs = V.state.riskPairs;
    $('alert-count').textContent = pairs.length;
    if(pairs.length === 0){
      $('alerts').innerHTML = '<div class="alert-row"><div class="alert-icon teal"></div><div class="alert-text"><div class="main-line">No active conjunctions</div><div class="sub-line">All tracked shells nominal</div></div></div>';
      return;
    }
    $('alerts').innerHTML = pairs.slice(0,6).map(p => {
      const level = p.d < 14 ? 'red' : 'amber';
      const label = p.d < 14 ? 'HIGH PROBABILITY' : 'MONITORING';
      return `<div class="alert-row">
        <div class="alert-icon ${level}"></div>
        <div class="alert-text">
          <div class="main-line">${p.a.name} ↔ ${p.b.name}</div>
          <div class="sub-line">${label} · miss dist ~${(p.d*1.1).toFixed(1)} km · ${V.SHELLS[p.a.shell].name}</div>
        </div>
      </div>`;
    }).join('');
  }

  function renderQueue(){
    $('queue').innerHTML = V.QUEUE.map(q => `
      <div class="queue-row">
        <div>
          <div class="queue-name">${q.name}</div>
          <div class="queue-meta">${q.site}</div>
        </div>
        <div class="queue-time">${q.t}</div>
      </div>`).join('');
  }

  const pad = n => n.toString().padStart(2,'0');
  function addLog(){
    const logEl = $('log');
    const d = new Date();
    const ts = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const msg = V.LOG_TEMPLATES[Math.floor(Math.random()*V.LOG_TEMPLATES.length)];
    const row = document.createElement('div');
    row.className = 'log-row';
    row.innerHTML = `<span class="ts">${ts}</span>${msg}`;
    logEl.prepend(row);
    while(logEl.children.length > 12) logEl.removeChild(logEl.lastChild);
  }

  V.panels = {
    start(){
      renderQueue();
      for(let i=0;i<6;i++) addLog();
      setInterval(addLog, 3500);
      setInterval(refreshAlerts, 1000);
    },
    updateStats
  };
})();
