/* ============================================================
   Shared shell: sidebar nav + pulse ticker + trip storage.
   Real tracked trips are stored in localStorage under 'natpac_trips'.
   This is genuinely-collected browser GPS data (see live-tracking.html),
   separate from the synthetic NATPAC_DEMO analytics dataset.
   ============================================================ */

const NAV = [
  {group:"Decision Overview", roles:["admin"], items:[
    {href:"admin.html", label:"Government Decision Center", icon:"◈"},
    {href:"traffic.html", label:"Traffic & Network Problems", icon:"◉"},
    {href:"live-tracking.html", label:"Live Mobility Monitor", icon:"◎"},
  ]},
  {group:"Demand & Service Planning", roles:["admin"], items:[
    {href:"od-matrix.html", label:"OD Demand & Travel Flows", icon:"⇄"},
    {href:"service-planning.html", label:"Public Transport Expansion", icon:"⇢"},
    {href:"modal-split.html", label:"Mode & Trip Purpose", icon:"◐"},
  ]},
  {group:"Investment & Projects", roles:["admin"], items:[
    {href:"corridors.html", label:"Corridor Investment Priority", icon:"≡"},
    {href:"budget.html", label:"Budget & Scheme Evaluation", icon:"₹"},
    {href:"whatif.html", label:"Project What-If Simulator", icon:"⇌"},
  ]},
  {group:"Evidence & Governance", roles:["admin"], items:[
    {href:"evidence.html", label:"Evidence & Methodology", icon:"§"},
    {href:"privacy.html", label:"Data Quality & Privacy", icon:"⛨"},
  ]},
  {group:"My Mobility", roles:["user"], items:[
    {href:"user-dashboard.html", label:"My Mobility Dashboard", icon:"◈"},
    {href:"live-tracking.html", label:"Start Live Tracking", icon:"◉"},
    {href:"my-trips.html", label:"My Trip Log", icon:"▤"},
    {href:"rewards.html", label:"Rewards & Points", icon:"★"},
    {href:"privacy.html", label:"Privacy & Data", icon:"⛨"},
  ]},
  {group:"Account", roles:["admin","user"], items:[
    {href:"login.html", label:"Switch Role / Account", icon:"⚿"},
  ]},
];

function renderShell(activeHref, pageEyebrow, pageTitle){
  const rail = document.getElementById("rail");
  let html = `
    <div class="rail-brand">
      <div class="mark"><span class="dot"></span><span class="name">NATPAC MOBILITY</span></div>
      <div class="sub">Kerala Mobility Intelligence Platform</div>
    </div>`;
  const auth = getAuth();
  const currentRole = auth ? auth.role : null;
  NAV.filter(g => !g.roles || !currentRole || g.roles.includes(currentRole)).forEach(g=>{
    const visibleItems = g.items.filter(it => !g.roles || !currentRole || g.roles.includes(currentRole));
    html += `<div class="rail-group"><div class="rail-group-label">${g.group}</div>`;
    visibleItems.forEach(it=>{
      const isActive = it.href === activeHref;
      html += `<a class="rail-link${isActive?" active":""}" href="${it.href}">
        <span class="ic">${it.icon}</span><span>${it.label}</span></a>`;
    });
    html += `</div>`;
  });
  html += `<div class="rail-foot">Demo build · runs locally in your browser<br>Synthetic Kerala dataset · not official statistics</div>`;
  rail.innerHTML = html;

  const topEyebrow = document.getElementById("topEyebrow");
  const topTitle = document.getElementById("topTitle");
  if(topEyebrow) topEyebrow.textContent = pageEyebrow || "";
  if(topTitle) topTitle.textContent = pageTitle || "";

  renderPulseBar();
}

function renderPulseBar(){
  const bar = document.getElementById("pulseBar");
  if(!bar) return;
  const trips = getTrips();
  const todayCount = trips.filter(t=>isToday(t.startTime)).length;
  const totalDistance = trips.reduce((s,t)=>s+(t.distanceKm||0),0).toFixed(1);
  bar.innerHTML = `
    <span class="liveflag"><span class="d"></span>LIVE DEMO</span>
    <span class="seg">Tracked devices (this browser): <b>1</b></span>
    <span class="seg">Your trips logged: <b>${trips.length}</b></span>
    <span class="seg">Trips today: <b>${todayCount}</b></span>
    <span class="seg">Distance tracked: <b>${totalDistance} km</b></span>
    <span class="seg">Demo network trips/day (synthetic): <b>${NATPAC_DEMO ? NATPAC_DEMO.odPairs.reduce((s,p)=>s+p.trips,0).toLocaleString() : "—"}</b></span>
  `;
}

function isToday(iso){
  if(!iso) return false;
  const d = new Date(iso), n = new Date();
  return d.getFullYear()===n.getFullYear() && d.getMonth()===n.getMonth() && d.getDate()===n.getDate();
}

/* ---------------- Trip storage (real, browser-collected) ---------------- */
const TRIP_KEY = "natpac_trips";

function getTrips(){
  try{ return JSON.parse(localStorage.getItem(TRIP_KEY)) || []; }
  catch(e){ return []; }
}
function saveTrips(trips){
  localStorage.setItem(TRIP_KEY, JSON.stringify(trips));
}
function addTrip(trip){
  const trips = getTrips();
  trips.unshift(trip);
  saveTrips(trips);
}
function getTrip(id){
  return getTrips().find(t=>t.id===id);
}
function updateTrip(id, patch){
  const trips = getTrips();
  const idx = trips.findIndex(t=>t.id===id);
  if(idx>-1){ trips[idx] = {...trips[idx], ...patch}; saveTrips(trips); }
}
function deleteTrip(id){
  saveTrips(getTrips().filter(t=>t.id!==id));
}
function newTripId(){
  return "TRP-" + Date.now().toString(36).toUpperCase();
}

function haversineKm(a,b){
  const R=6371, toRad=x=>x*Math.PI/180;
  const dLat=toRad(b.lat-a.lat), dLng=toRad(b.lng-a.lng);
  const s = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(s),Math.sqrt(1-s));
}

function fmtDuration(ms){
  const s = Math.round(ms/1000);
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
  if(h>0) return `${h}h ${m}m`;
  if(m>0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

/* ---------------- Auth (simple local demo login) ---------------- */
const AUTH_KEY = "natpac_auth";

function getAuth(){
  try{ return JSON.parse(localStorage.getItem(AUTH_KEY)) || null; }
  catch(e){ return null; }
}
function setAuth(name, role){
  localStorage.setItem(AUTH_KEY, JSON.stringify({name, role, since:new Date().toISOString()}));
}
function logout(){
  localStorage.removeItem(AUTH_KEY);
  window.location.href = "login.html";
}
function requireRole(role){
  const a = getAuth();
  if(!a || a.role !== role){ window.location.href = "login.html"; }
  return a;
}
function renderAccountBadge(){
  const el = document.getElementById("accountBadge");
  if(!el) return;
  const a = getAuth();
  if(!a){
    el.innerHTML = `<a class="btn ghost" href="login.html">Log in</a>`;
  } else {
    el.innerHTML = `<span class="role-badge">${a.role==="admin"?"Gov Admin":"Citizen"}: ${a.name}</span>
      <button class="btn ghost" onclick="logout()">Log out</button>`;
  }
}

/* ---------------- Contribution points (bonus/incentive) ---------------- */
function getPoints(){
  const trips = getTrips();
  let pts = trips.length * 10; // base points per trip
  pts += trips.filter(t=>t.validated).length * 5; // bonus for validating
  pts += Math.round(trips.reduce((s,t)=>s+(t.distanceKm||0),0)); // 1pt per km
  return pts;
}
function pointsTier(pts){
  if(pts>=500) return "Gold Contributor";
  if(pts>=150) return "Silver Contributor";
  if(pts>0) return "Bronze Contributor";
  return "New Contributor";
}

/* Simple rule-based mode inference from average speed (km/h) —
   mirrors the "hybrid rule-based + confidence" approach described
   in the platform spec, simplified for a local demo. */
function inferMode(avgSpeedKmh, maxSpeedKmh){
  if(avgSpeedKmh < 1.5) return {mode:"Stationary", confidence:0.5};
  if(avgSpeedKmh < 6) return {mode:"Walking", confidence:0.85};
  if(avgSpeedKmh < 16) return {mode:"Cycling", confidence:0.6};
  if(avgSpeedKmh < 35) return {mode: maxSpeedKmh>45 ? "Bus / Car (mixed)" : "Two-wheeler / Auto", confidence:0.55};
  if(avgSpeedKmh < 80) return {mode:"Car / Bus", confidence:0.6};
  return {mode:"Train / High-speed", confidence:0.5};
}
