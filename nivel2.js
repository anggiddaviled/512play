// ===== NIVEL 2 · Bloque 1: casa de mamá y hamaca =====
const recuerdos = [];
const H = { prog:0, ok:0, nota:null, noSit:0 };
let antes9 = T();

// Level 1 ahora termina en la calle frente a la casa de mamá
const cambiarZona9 = cambiarZona;
cambiarZona = function(p, z){
  if (z === "camino") z = "frente";
  cambiarZona9(p, z);
  p.sentado = false; p.hold = false;
};
function ir(z, x, y){
  cambiarZona(yo, z); yo.x = x; yo.y = y; destino = null;
  enviar({ ev:"zona", z:z });
}

// ---- Por dónde se puede caminar ----
const pasable9 = pasable;
pasable = function(x, y){
  const z = yo.zona;
  if (z === "frente"){
    if (x >= 150 && x <= 210 && y >= 380 && y <= 470) return true;   // escalera
    if (x >= 10 && x <= 350 && y >= 470 && y <= 610) return true;    // calle
    return x >= 10 && x <= 80 && y >= 30 && y <= 470;                // calle hacia los Volkswagen
  }
  if (z === "porche"){
    if (x < 24 || x > 336 || y < 272 || y > 592) return false;
    if (x > 296 && !(y > 380 && y < 440)) return false;              // media pared (con puerta)
    return Math.hypot(x-60, y-330) >= 30 && Math.hypot(x-150, y-370) >= 34;
  }
  if (z === "hamaca"){
    if (x < 20 || x > 340 || y < 60 || y > 605) return false;
    if (Math.hypot(x-70, y-230) < 24 || Math.hypot(x-250, y-230) < 24) return false;
    return !(Math.abs(x-160) < 60 && Math.abs(y-236) < 12);
  }
  if (z === "vw") return x >= 10 && x <= 350 && y >= 60 && y <= 610;
  return pasable9(x, y);
};

// ---- Hamaca ----
function sentar(v){
  yo.sentado = v; yo.hold = false; destino = null;
  if (v){ yo.x = yo.tipo === "ella" ? 140 : 180; yo.y = 236; }
  else { yo.x = 160; yo.y = 290; H.noSit = T() + 1.5; }
  enviar({ ev:"n2", k:"sit", v:v });
}
function iniciarMecer(){
  H.ok = T();
  H.nota = Object.assign({ t0:T()+3 }, H.nota || {});
  H.hojas = [];
  for (let i = 0; i < 30; i++) H.hojas.push({ x:30+Math.random()*300, t0:T()+Math.random()*6, v:30+Math.random()*40 });
}
function tomarNota(propia){
  if (H.nota && H.nota.tomada) return;
  H.nota = Object.assign(H.nota || { t0:0 }, { tomada:true });
  recuerdos.push("«Siempre estaré aquí para escucharte, incluso cuando no encuentres las palabras»");
  btnRec.textContent = "📝 " + recuerdos.length; btnRec.style.display = "block";
  aviso("Recuerdo guardado 📝");
  if (propia) enviar({ ev:"n2", k:"nota" });
}
addEventListener("pointerdown", e => {
  if (e.target !== c || yo.zona !== "hamaca" || !H.nota || H.nota.tomada || T() < H.nota.t0 + 2.5) return;
  const x = (e.clientX-ox)/s, y = (e.clientY-oy)/s;
  if (Math.hypot(x-160, y-300) < 32) tomarNota(true);
}, true);

// ---- Botones y panel de recuerdos ----
const estiloB = "position:fixed;bottom:16px;font-size:18px;padding:14px 20px;display:none;touch-action:none;user-select:none;";
const btnMecer = document.createElement("button");
btnMecer.textContent = "MECER"; btnMecer.style.cssText = estiloB + "left:20px;background:#7a4fb5";
const btnBajar = document.createElement("button");
btnBajar.textContent = "Bajar"; btnBajar.style.cssText = estiloB + "right:20px;background:#3a2a55";
const btnRec = document.createElement("button");
btnRec.style.cssText = "position:fixed;top:72px;right:10px;font-size:15px;padding:6px 10px;display:none";
const panelRec = document.createElement("div");
panelRec.style.cssText = "position:fixed;left:16px;right:16px;top:110px;padding:14px;border-radius:12px;background:#140a28f5;border:2px solid #c9a6ff;display:none;white-space:pre-line;z-index:20";
[btnMecer, btnBajar, btnRec, panelRec].forEach(b => document.body.appendChild(b));
const soltar = () => { if (yo.hold){ yo.hold = false; enviar({ ev:"n2", k:"hold", v:false }); } };
btnMecer.onpointerdown = e => { e.preventDefault(); yo.hold = true; enviar({ ev:"n2", k:"hold", v:true }); };
["onpointerup","onpointerleave","onpointercancel"].forEach(ev => btnMecer[ev] = soltar);
btnMecer.oncontextmenu = e => e.preventDefault();
btnBajar.onclick = () => sentar(false);
btnRec.onclick = () => {
  panelRec.textContent = recuerdos.join("\n\n");
  panelRec.style.display = panelRec.style.display === "none" ? "block" : "none";
};

// Conexión: sentarse, mecer y nota
const configurar9 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "sit"){ otro.sentado = d.v; if (!d.v) otro.hold = false; }
    else if (d.k === "hold") otro.hold = d.v;
    else if (d.k === "nota") tomarNota(false);
  });
  configurar9();
};

// ---- Dibujo de los escenarios ----
function rect(x, y, w, h, color){ ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function dibujarFrente(){
  rect(0, 0, 360, 640, "#0e1424");
  rect(10, 470, 340, 140, "#3a3550"); rect(10, 30, 70, 440, "#3a3550");
  rect(100, 40, 250, 340, "#c9b8a0");
  rect(130, 90, 60, 50, "#2a3a55"); rect(240, 90, 60, 50, "#2a3a55"); rect(190, 200, 44, 100, "#4a3020");
  rect(100, 380, 250, 14, "#8a7a6a");
  rect(100, 400, 48, 40, "#2f5a36"); rect(212, 400, 48, 40, "#2f5a36");
  for (let i = 0; i < 5; i++){ circulo(108+i*9, 415, 3, "#f48fb1"); circulo(220+i*9, 415, 3, "#ffd25a"); }
  for (let y = 390; y < 470; y += 14) rect(150, y, 60, 4, "#b8a894");
}
function dibujarPorche(){
  rect(0, 0, 360, 640, "#1a1420");
  rect(0, 0, 360, 270, "#cdbba0");
  rect(40, 70, 70, 80, "#2a3a55"); rect(250, 70, 70, 80, "#2a3a55"); rect(150, 60, 60, 140, "#4a3020");
  rect(0, 270, 360, 330, "#8a7a6a");
  rect(300, 270, 60, 120, "#b8a894"); rect(300, 440, 60, 150, "#b8a894");
  rect(300, 380, 60, 60, "#4a3020");
  for (let i = 0; i < 3; i++) rect(322+i*10, 386, 4, 48, "#2a1a10");
  rect(40, 320, 40, 30, "#6b4a2a"); circulo(60, 322, 28, "#2f5a36"); circulo(52, 316, 5, "#f48fb1");
  circulo(150, 370, 22, "#c8a165"); circulo(112, 392, 12, "#b8904f"); circulo(190, 350, 12, "#b8904f");
  rect(150, 585, 60, 15, "#b8a894");
}
function dibujarHamaca(t){
  const amp = H.ok ? Math.min(1, (t-H.ok)/6) : 0, sac = amp*3*Math.sin(t*9);
  rect(0, 0, 360, 640, "#102418"); rect(20, 60, 320, 545, "#3d2f22");
  rect(280, 56, 60, 8, "#b8a894"); rect(40, 598, 60, 10, "#4a3020");
  for (let i = 0; i < 14; i++) circulo(40+(i*37)%90, 390+Math.floor(i/3)*38, 5, i%2 ? "#f48fb1" : "#ffd25a");
  for (let i = 0; i < 5; i++) circulo(40+i*22, 560, 14, "#1f4d2b");
  circulo(70, 230, 14, "#5b3b2a"); circulo(250, 230, 14, "#5b3b2a");
  const dy = amp*18*Math.sin(t*(2+4*amp));
  ctx.fillStyle = "#7a4fb5"; ctx.beginPath(); ctx.ellipse(160, 236+dy*0.4, 56, 12, 0, 0, 6.3); ctx.fill();
  return { amp, sac, dy };
}
function dibujarVW(){
  rect(0, 0, 360, 640, "#0f1218");
  for (let i = 0; i < 6; i++) rect(30+(i%3)*110, 140+Math.floor(i/3)*140, 80, 44, "#2a2f3a");
  ctx.fillStyle = "#c9a6ff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Cementerio de Volkswagen", 180, 100);
  ctx.fillText("(próximo bloque)", 180, 122);
}

// ---- Botón temporal para probar ----
const atajo3 = document.createElement("button");
atajo3.textContent = "Ir al Nivel 2";
atajo3.style.cssText = "position:fixed;top:108px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo3.onclick = () => ir("frente", 180, 560);
document.body.appendChild(atajo3);

const ZONAS = ["frente", "porche", "hamaca", "vw"];
function bucle9(){
  requestAnimationFrame(bucle9);
  const t = T(), dt = Math.min(t-antes9, 0.1); antes9 = t;
  if (!libre) return;
  atajo3.style.display = yo.zona === "fuera" ? "block" : "none";
  const z = yo.zona;
  if (!ZONAS.includes(z)){
    [btnMecer, btnBajar].forEach(b => b.style.display = "none");
    return;
  }
  barraBtn.style.display = "none";
  // Puertas
  if (z === "frente"){
    if (yo.x >= 150 && yo.x <= 210 && yo.y <= 392) return ir("porche", 180, 560);
    if (yo.x <= 80 && yo.y <= 36) return ir("vw", 45, 590);
  } else if (z === "porche"){
    if (yo.y >= 588 && yo.x >= 150 && yo.x <= 210) return ir("frente", 180, 420);
    if (yo.x >= 328 && yo.y > 380 && yo.y < 440) return ir("hamaca", 300, 100);
  } else if (z === "hamaca"){
    if (yo.y <= 64 && yo.x >= 280) return ir("porche", 270, 410);
    if (yo.y >= 600 && yo.x <= 110) return ir("frente", 330, 540);
    if (!yo.sentado && t > H.noSit && Math.hypot(yo.x-160, yo.y-236) < 40) sentar(true);
  } else if (yo.y >= 606) return ir("frente", 45, 60);

  // Mecer: los dos sentados y presionando a la vez 4 s
  const juntos2 = yo.sentado && (!conn || otro.sentado);
  const ambosHold = yo.hold && (!conn || otro.hold);
  if (z === "hamaca" && juntos2 && !H.ok){
    H.prog = ambosHold ? Math.min(4, H.prog+dt) : Math.max(0, H.prog-dt*2);
    if (H.prog >= 4) iniciarMecer();
  }
  btnMecer.style.display = z === "hamaca" && juntos2 && !H.ok ? "block" : "none";
  btnBajar.style.display = z === "hamaca" && yo.sentado ? "block" : "none";

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  let mov = { amp:0, sac:0, dy:0 };
  if (z === "frente") dibujarFrente();
  else if (z === "porche") dibujarPorche();
  else if (z === "hamaca") mov = dibujarHamaca(t);
  else dibujarVW();

  [ella, el].sort((a, b) => a.y-b.y).forEach(p => {
    if (p.zona !== z) return;
    const sube = p.sentado ? mov.dy*0.4 : 0;
    ctx.save(); ctx.translate(0, sube);
    persona(p, t); barraVida(p, CFG.vida);
    ctx.restore();
  });

  if (z === "hamaca"){
    // copas de los árboles (se sacuden) y hojas
    circulo(70+mov.sac, 215, 48, "rgba(31,77,43,.75)");
    circulo(250-mov.sac, 215, 48, "rgba(31,77,43,.75)");
    if (H.ok) (H.hojas || []).forEach(h => {
      if (t < h.t0) return;
      const y = 120 + ((t-h.t0)*h.v) % 520;
      circulo(h.x+Math.sin(y/20)*10, y, 4, "#6aa84f");
    });
    if (H.nota && !H.nota.tomada && t >= H.nota.t0){
      const k = Math.min(1, (t-H.nota.t0)/2.5);
      rect(150, 110+190*k, 20, 14, "#fff3b0");
      ctx.fillStyle = "#5b3b5e"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✉", 160, 121+190*k);
    }
    if (juntos2 && !H.ok){
      rect(80, 590, 200, 10, "#000"); rect(81, 591, 198*H.prog/4, 8, "#c9a6ff");
    }
  }
  ctx.restore();
}
bucle9();
// ===== NIVEL 2 · Bloque 2: cementerio de Volkswagen =====
const FORMAS = ["▲", "●", "■", "★"];
const COCHES = [
  { x:70,  y:300, color:"#2b6cb0", nombre:"azul izquierda", emoji:"🔵" },
  { x:180, y:210, color:"#c0392b", nombre:"rojo",           emoji:"🔴" },
  { x:290, y:300, color:"#2b6cb0", nombre:"azul derecha",   emoji:"🔵" }
];
const ADORNO = [[60,150],[300,150],[120,390],[240,390],[50,520],[310,520],[120,570],[240,570],[180,120]];
const MEC = { x:180, y:470 };
const V = { ok:false, formas:[], orden:[], rueda:[-1,-1,-1], resuelto:false,
  envio:null, sigSpawn:0, actYo:0, actOtro:0, noPanel:0, avisoGate:0 };
let idF = 100, panelAbierto = false, vidaAnt = 100;

function generarPuzzle(){
  const mezcla = a => a.slice().sort(() => Math.random()-0.5);
  return { formas:mezcla([0,1,2,3]).slice(0,3), orden:mezcla([0,1,2]) };
}
const veTodo = () => !conn;                       // en modo prueba ves toda la información
const veOrden = () => yo.tipo === "ella" || veTodo();
const vePlacas = () => yo.tipo === "el" || veTodo();

// ---- Mapa ----
const pasableB2 = pasable;
pasable = function(x, y){
  if (yo.zona !== "vw") return pasableB2(x, y);
  if (x < 12 || x > 348 || y < 62 || y > 610) return false;
  const bloq = ADORNO.concat(COCHES.map(c => [c.x, c.y])).concat([[MEC.x, MEC.y]]);
  return !bloq.some(([cx, cy]) => Math.abs(x-cx) < 28 && Math.abs(y-cy) < 17);
};
function escarabajo(x, y, color, clave){
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, 22, 12, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x, y-2, 10, 6, 0, 0, 6.3); ctx.fill();
  circulo(x-14, y+11, 4, "#111"); circulo(x+14, y+11, 4, "#111");
}
dibujarVW = function(){
  const t = T();
  rect(0, 0, 360, 640, "#0b0f14"); rect(20, 60, 320, 550, "#2a2620");
  for (let i = 0; i < 14; i++) circulo(30+(i*53)%300, 80+(i*97)%500, 9, "rgba(40,80,45,.5)");
  ADORNO.forEach(([x, y]) => escarabajo(x, y, "#3b6ea5"));
  COCHES.forEach(c => {
    circulo(c.x, c.y, 38, "rgba(255,235,150," + (0.1+0.05*Math.sin(t*3)) + ")");
    escarabajo(c.x, c.y, c.color);
  });
  rect(MEC.x-22, MEC.y-17, 44, 34, "#6b4a3a");
  [-12, 0, 12].forEach(d => circulo(MEC.x+d, MEC.y, 7, "#2a1a10"));
  rect(336, 100, 14, 70, V.resuelto ? "#1a2a1a" : "#5a5a66");
  if (V.resuelto){ ctx.fillStyle = "#bfe8c9"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText("↓", 330, 140); }
};

// ---- Fantasmas (los maneja el anfitrión; se sincronizan con el sistema de oleadas) ----
function fantasmas(){ return Object.keys(OBJ).filter(k => OBJ[k].e === "fant" && !OBJ[k].borra); }
function surgir(){
  OBJ["z"+(idF++)] = { x:30+Math.random()*300, y:Math.random() < 0.5 ? 80 : 570, vida:60, max:60, zona:"vw",
    e:"fant", t:T(), dir:{x:0, y:0}, pego:[], charco:0, borra:0, ult:0 };
}
function pensarFantasmas(t, dt){
  const vivos = [ella, el].filter(p => p.zona === "vw" && (conn || p === yo));
  if (!vivos.length) return;
  fantasmas().forEach(k => {
    const m = OBJ[k];
    if (activo("jaula") && jaula.obj === m) return;
    const p = vivos.slice().sort((a, b) => Math.hypot(a.x-m.x, a.y-m.y) - Math.hypot(b.x-m.x, b.y-m.y))[0];
    const dx = p.x-m.x, dy = p.y-m.y, d = Math.hypot(dx, dy) || 1;
    if (d > 18){ m.x += dx/d*40*dt; m.y += dy/d*40*dt; }
    else if (t - m.ult > 1.2){ herir(p, 8); m.ult = t; }
  });
  if (!V.resuelto && fantasmas().length < 2 && t > V.sigSpawn){ surgir(); V.sigSpawn = t + 6; }
}
function fantasma(m, t){
  ctx.save(); ctx.globalAlpha = m.borra ? Math.max(0, 1-(t-m.borra)) : 1;
  for (let i = 0; i < 5; i++)
    circulo(m.x-12+i*6+Math.sin(t*4+i)*2, m.y-6+Math.cos(t*3+i)*3, 11-(i%2)*3, "rgba(70,60,85,.85)");
  [-12, 12].forEach(d => { circulo(m.x+d, m.y+10, 6, "#1a1a1a"); circulo(m.x+d, m.y+10, 2, "#777"); });
  circulo(m.x-4, m.y-9, 2, "#e7c6ff"); circulo(m.x+5, m.y-9, 2, "#e7c6ff");
  ctx.restore(); barraVida(m, m.max);
}

// ---- Acertijo ----
const panelM = document.createElement("div");
panelM.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:20;padding:14px;border-radius:14px;background:#140a28f5;border:2px solid #c9a6ff;text-align:center;display:none";
document.body.appendChild(panelM);

function pintarPanel(){
  panelM.innerHTML = "";
  const add = txt => { const d = document.createElement("div"); d.textContent = txt; d.style.margin = "6px"; panelM.appendChild(d); };
  add("Mecanismo oxidado");
  add(veOrden() ? "Orden: " + V.orden.map(i => COCHES[i].emoji + " " + COCHES[i].nombre).join("  →  ")
                : "El orden está borroso... pídeselo a ella");
  const fila = document.createElement("div");
  for (let i = 0; i < 3; i++){
    const b = document.createElement("button");
    b.textContent = V.rueda[i] < 0 ? "?" : FORMAS[V.rueda[i]];
    b.style.cssText = "font-size:28px;width:64px;margin:4px";
    b.onclick = () => {
      if (yo.tipo !== "ella" && !veTodo()) return;
      V.rueda[i] = (V.rueda[i]+1) % 4;
      enviar({ ev:"n2", k:"rueda", i:i, v:V.rueda[i] }); pintarPanel();
    };
    fila.appendChild(b);
  }
  panelM.appendChild(fila);
  if (!veOrden() || (yo.tipo !== "ella" && !veTodo())) add("Solo ella gira las ruedas");
  const ac = document.createElement("button");
  ac.textContent = "ACTIVAR"; ac.style.cssText = "font-size:18px;padding:12px 20px;margin:4px;background:#7a4fb5";
  ac.onclick = () => { V.actYo = T(); enviar({ ev:"n2", k:"act" }); chequear(); };
  panelM.appendChild(ac);
}
function chequear(){
  if (V.resuelto) return;
  const dos = !conn || (V.actYo && V.actOtro && Math.abs(V.actYo-V.actOtro) < 1.2);
  if (!dos) return;
  V.actYo = V.actOtro = 0;
  const ok = [0, 1, 2].every(i => V.rueda[i] === V.formas[V.orden[i]]);
  if (ok){
    V.resuelto = true; aviso("¡Se abrió el camino! ✨");
    if (esJefe()) fantasmas().forEach(k => OBJ[k].vida = 0);
  } else {
    V.rueda = [-1, -1, -1]; aviso("No era... el mecanismo se reinicia");
    if (esJefe()){ surgir(); surgir(); }
  }
  if (panelAbierto) pintarPanel();
}

// Conexión: acertijo
const configurarB2 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2" || !["puzzle", "rueda", "act"].includes(d.k)) return f(d);
    if (d.k === "puzzle"){ V.formas = d.f; V.orden = d.o; V.ok = true; }
    else if (d.k === "rueda"){ V.rueda[d.i] = d.v; if (panelAbierto) pintarPanel(); }
    else { V.actOtro = T(); chequear(); }
  });
  configurarB2();
};

// Atajo temporal (ahora también deja el Nivel 1 como terminado)
atajo3.onclick = () => {
  if (esJefe()){ fase4("fin"); ola.f = "ganado"; }
  ir("frente", 180, 560);
};

// ---- Bucle del cementerio ----
let antes10 = T();
function bucle10(){
  requestAnimationFrame(bucle10);
  const t = T(), dt = Math.min(t-antes10, 0.1); antes10 = t;
  if (!libre) return;
  if (!V.ok && esJefe()) Object.assign(V, generarPuzzle(), { ok:true });
  if (V.ok && conn && conn.open && V.envio !== conn && esJefe()){
    V.envio = conn; enviar({ ev:"n2", k:"puzzle", f:V.formas, o:V.orden });
  }
  if (esJefe() && yo.zona === "vw" || (conn && esJefe() && (ella.zona === "vw" || el.zona === "vw"))) pensarFantasmas(t, dt);

  if (yo.zona !== "vw"){ panelM.style.display = "none"; panelAbierto = false; vidaAnt = yo.vida; return; }
  // Interrupción por golpe
  if (yo.vida < vidaAnt - 0.5){ V.noPanel = t + 2.5; aviso("¡Te interrumpieron!"); }
  vidaAnt = yo.vida;
  // Abrir o cerrar el mecanismo
  const d = Math.hypot(yo.x-MEC.x, yo.y-MEC.y);
  if (V.ok && !V.resuelto && d < 55 && t > V.noPanel && !panelAbierto){ panelAbierto = true; pintarPanel(); }
  if (panelAbierto && (d > 80 || t < V.noPanel || V.resuelto)) panelAbierto = false;
  panelM.style.display = panelAbierto ? "block" : "none";
  // Puerta al mirador (se construye en el siguiente bloque)
  if (V.resuelto && yo.x >= 334 && yo.y >= 100 && yo.y <= 170 && t > V.avisoGate){
    aviso("El camino al mirador se abre en el próximo bloque ✨"); V.avisoGate = t + 4;
  }

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  monstruos().forEach(m => { if (m.e === "fant") fantasma(m, t); });
  if (V.ok) COCHES.forEach((c, i) => {
    if (Math.hypot(yo.x-c.x, yo.y-c.y) > 60) return;
    rect(c.x-20, c.y-42, 40, 22, "#f2f2f2");
    ctx.fillStyle = "#222"; ctx.textAlign = "center"; ctx.font = "bold 16px sans-serif";
    ctx.fillText(vePlacas() ? FORMAS[V.formas[i]] : "░░░", c.x, c.y-26);
  });
  ctx.restore();
}
bucle10();
// ===== NIVEL 2 · Bloque 3: mirador y constelación 512 =====
V.avisoGate = Infinity;     // el aviso provisional de la reja ya no hace falta

// 16 estrellas que dibujan 5, 1 y 2 (cada número es un trazo aparte)
const DIG = [
  { x0:40,  pts:[[1,0],[0,0],[0,1],[1,1],[1,2],[0,2]] },
  { x0:150, pts:[[0.1,0.45],[0.5,0],[0.5,1],[0.5,2]] },
  { x0:235, pts:[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2]] }
];
const ESTR = [];
DIG.forEach((d, di) => d.pts.forEach(p => ESTR.push({ x:d.x0+p[0]*70, y:95+p[1]*70, di:di })));
const M = { i:0, fallo:0, hecho:false, guardado:false, aviso:false, tFin:0 };
let cieloTocado = false;

const pasableB3 = pasable;
pasable = function(x, y){
  if (yo.zona !== "mirador") return pasableB3(x, y);
  return x >= 20 && x <= 340 && y >= 400 && y <= 610;
};

// ---- Tarjeta con el mensaje ----
const tarjeta = document.createElement("div");
tarjeta.style.cssText = "position:fixed;left:24px;right:24px;top:22%;padding:18px;border-radius:14px;background:#0a0f24ee;border:2px solid #ffd25a;font-size:20px;line-height:1.5;text-align:center;font-style:italic;display:none;z-index:20";
document.body.appendChild(tarjeta);

function terminar(){
  if (M.hecho) return;
  M.hecho = true; M.tFin = T();
  if (!M.guardado){
    M.guardado = true;
    recuerdos.push("Constelación 512: «Mientras haya estrellas, siempre te pediré como deseo. Te amo»");
    btnRec.textContent = "📝 " + recuerdos.length; btnRec.style.display = "block";
  }
  tarjeta.textContent = "«Mientras haya estrellas, siempre te pediré como deseo. Te amo»";
  tarjeta.style.display = "block";
  setTimeout(() => tarjeta.style.display = "none", 9000);
}
function avanzar(n){ M.i = n; if (n >= ESTR.length) terminar(); }

// ---- Tocar estrellas (el cielo; el cemento sigue siendo para caminar) ----
function tocarEstrella(e){
  if (e.target !== c || yo.zona !== "mirador") return;
  const p = e.changedTouches ? e.changedTouches[0] : e;
  const x = (p.clientX-ox)/s, y = (p.clientY-oy)/s;
  if (y > 375 || M.hecho) return;
  e.preventDefault(); e.stopPropagation();
  cieloTocado = e.type === "touchstart";
  let k = -1, dm = 26;
  ESTR.forEach((q, i) => { const d = Math.hypot(q.x-x, q.y-y); if (d < dm){ dm = d; k = i; } });
  if (k < 0 || k < M.i) return;
  if (k !== M.i){ M.fallo = T(); return; }              // equivocada: la línea parpadea, sin castigo
  const duenio = k % 2 ? "el" : "ella";
  if (conn && yo.tipo !== duenio){ aviso(duenio === "el" ? "Esa estrella la toca él 💜" : "Esa estrella la toca ella 🌸"); return; }
  avanzar(k+1); enviar({ ev:"n2", k:"star", i:M.i });
}
["touchstart", "mousedown"].forEach(ev => addEventListener(ev, tocarEstrella, { capture:true, passive:false }));
addEventListener("touchmove", e => { if (cieloTocado && e.target === c) e.stopPropagation(); }, true);
addEventListener("touchend", () => cieloTocado = false, true);

// Conexión: estrellas
const configurarB3 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev === "n2" && d.k === "star"){ if (d.i > M.i) avanzar(d.i); return; }
    f(d);
  });
  configurarB3();
};

// ---- Dibujo ----
function dibujarMirador(t){
  rect(0, 0, 360, 380, "#070b22");
  for (let i = 0; i < 60; i++) circulo((i*97)%360, (i*53)%300, 0.9, "rgba(255,255,255," + (0.3+0.2*Math.sin(t*2+i)) + ")");
  ctx.fillStyle = "#0d1420"; ctx.beginPath();
  [[0,330],[60,300],[120,340],[200,290],[280,330],[360,300],[360,380],[0,380]].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.fill();
  for (let i = 0; i < 14; i++) circulo(10+(i*61)%340, 355+(i*29)%22, 1.6, "#ffd25a");
  rect(0, 380, 360, 260, "#8d8d94"); rect(0, 380, 360, 12, "#6e6e76");
  for (let i = 0; i < 10; i++) rect(10+i*38, 380, 6, 20, "#555");

  // constelación
  const parpadeo = t < M.fallo+0.8 && Math.floor(t*10) % 2;
  ctx.strokeStyle = "rgba(255,240,180," + (parpadeo ? 0.15 : (M.hecho ? 1 : 0.7)) + ")"; ctx.lineWidth = M.hecho ? 3 : 2;
  for (let i = 1; i < M.i; i++){
    if (ESTR[i].di !== ESTR[i-1].di) continue;
    ctx.beginPath(); ctx.moveTo(ESTR[i-1].x, ESTR[i-1].y); ctx.lineTo(ESTR[i].x, ESTR[i].y); ctx.stroke();
  }
  ESTR.forEach((q, i) => {
    const col = i % 2 ? "#b9a6ff" : "#ff8fa8";
    if (i < M.i) { circulo(q.x, q.y, 9, col + "55"); circulo(q.x, q.y, 4.5, "#fff3b0"); }
    else if (i === M.i && !M.hecho){ circulo(q.x, q.y, 14+4*Math.sin(t*6), col + "66"); circulo(q.x, q.y, 5, col); }
    else circulo(q.x, q.y, 2.5, "rgba(255,255,255,.55)");
  });
}

// ---- Atajo temporal para probar ----
const atajo4 = document.createElement("button");
atajo4.textContent = "Ir al mirador";
atajo4.style.cssText = "position:fixed;top:144px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo4.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } ir("mirador", 180, 560); };
document.body.appendChild(atajo4);

function bucle11(){
  requestAnimationFrame(bucle11);
  const t = T();
  if (!libre) return;
  atajo4.style.display = yo.zona === "fuera" ? "block" : "none";
  // Reja de los Volkswagen -> mirador
  if (yo.zona === "vw" && V.resuelto && yo.x >= 334 && yo.y >= 100 && yo.y <= 170) return ir("mirador", 180, 560);
  if (yo.zona !== "mirador") return;
  if (yo.y >= 606) return ir("vw", 330, 200);
  if (!M.aviso && !M.hecho){ M.aviso = true; aviso("Toca la estrella que late ✨"); }

  barraBtn.style.display = "none"; panelM.style.display = "none";
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  rect(0, 0, 360, 640, "#000");
  dibujarMirador(t);
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, t));
  ctx.restore();
}
bucle11();
// ===== NIVEL 2 · Bloque 4: calle rural (sigilo) =====
const CALLE_H = 2400;                       // largo de la calle (valor ajustable)
const LUCES = [];
for (let i = 0; i < 12; i++){
  const y = 2250 - i*180, tipo = ["fija", "inter", "rep"][i%3];
  LUCES.push({ y:y, tipo:tipo, ph:i*1.7,
    x: tipo === "fija" ? (i%2 ? 150 : 210) : 180,
    r: tipo === "fija" ? 60 : tipo === "inter" ? 82 : 72,
    p: tipo === "inter" ? 6+(i%4) : 8+(i%3)*2 });
}
const ROCAS = [[130,2050],[225,1900],[150,1650],[215,1480],[125,1330],[230,1120],[165,980],[210,830],[135,640],[225,480],[170,320]];
const PUNTOS = [{ x:180, y:2350 }, { x:180, y:1800 }, { x:180, y:1260 }, { x:180, y:720 }];   // últimos puntos seguros
const L = { t0:T(), ini:false, sig:0, aviso:0, D:0, cp:0, sepAviso:0 };
let antes12 = T(), camY = 0;

const pasableB4 = pasable;
pasable = function(x, y){
  if (yo.zona !== "calle") return pasableB4(x, y);
  if (x < 100 || x > 260 || y < 62 || y > 2385) return false;
  return !ROCAS.some(r => Math.hypot(x-r[0], y-r[1]) < 14);
};

// Estado de una luz: encendida, destello previo y segundos que faltan
function luz(l, t){
  const tt = t - L.t0 + l.ph;
  if (l.tipo === "fija") return { on:true, falta:0 };
  const m = tt % l.p;
  if (l.tipo === "inter") return { on: m < l.p*0.5, falta: m < l.p*0.5 ? 0 : l.p-m };
  return { on: m >= l.p-2, flicker: m >= l.p-2.8 && m < l.p-2, falta: m >= l.p-2 ? 0 : l.p-2-m };
}
const expuesto = (p, t) => LUCES.some(l => luz(l, t).on && Math.hypot(p.x-l.x, p.y-l.y) < l.r);

function volverAlPunto(){
  const q = PUNTOS[L.cp];
  yo.x = q.x + (yo.tipo === "ella" ? -14 : 14); yo.y = q.y; destino = null; L.D = 0;
  aviso("Los vieron... vuelven al último punto seguro");
}

// Conexión: luces y caídas
const configurarB4 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev === "n2" && d.k === "luces"){ L.t0 = T() - d.el; L.D = d.d; return; }
    if (d.ev === "n2" && d.k === "caida"){ if (yo.zona === "calle") volverAlPunto(); return; }
    f(d);
  });
  configurarB4();
};

// ---- Dibujo ----
function dibujarCalle(t, previa){
  rect(0, 0, 360, CALLE_H, "#07090f");
  rect(100, 0, 160, CALLE_H, "#2a2a30");
  for (let y = 30; y < CALLE_H; y += 60) rect(178, y, 4, 24, "rgba(255,255,255,.18)");
  for (let y = 40; y < CALLE_H; y += 260){
    rect(4, y, 84, 210, "#2b2430"); rect(272, y, 84, 210, "#2b2430");
    rect(30, y+40, 24, 30, "#3a3340"); rect(306, y+120, 24, 30, "#3a3340");
  }
  PUNTOS.slice(1).forEach(q => rect(104, q.y-6, 152, 12, "rgba(90,120,200,.18)"));   // sombra segura
  ROCAS.forEach(r => { circulo(r[0], r[1], 12, "#55555e"); circulo(r[0]-3, r[1]-3, 5, "#6a6a74"); });
  LUCES.forEach(l => {
    if (l.y < camY-150 || l.y > camY+800) return;
    const st = luz(l, t);
    if (st.on){
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, "rgba(255,235,160,.55)"); g.addColorStop(1, "rgba(255,235,160,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.fill();
      circulo(l.x, l.y, 5, "#fff3b0");
    } else {
      circulo(l.x, l.y, 4, "#3a3a44");
      if (st.flicker && Math.floor(t*14) % 2) circulo(l.x, l.y, 7, "#fff3b0");
      if (previa && l.tipo !== "fija" && st.falta < 3){       // solo ella ve cuánto falta
        ctx.strokeStyle = "rgba(255,235,160,.5)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.stroke();
        ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(Math.ceil(st.falta), l.x, l.y-8);
      }
    }
  });
}

// ---- Atajo temporal para probar ----
const atajo5 = document.createElement("button");
atajo5.textContent = "Ir a la calle";
atajo5.style.cssText = "position:fixed;top:180px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo5.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } ir("calle", 180, 2350); };
document.body.appendChild(atajo5);

// Salida del cementerio hacia la calle: borde de arriba, al centro
const dibujarVW12 = dibujarVW;
dibujarVW = function(){
  dibujarVW12();
  ctx.fillStyle = "#bfe8c9"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("↑ calle", 180, 82);
};

function bucle12(){
  requestAnimationFrame(bucle12);
  const t = T(), dt = Math.min(t-antes12, 0.1); antes12 = t;
  if (!libre) return;
  atajo5.style.display = yo.zona === "fuera" ? "block" : "none";
  if (yo.zona === "vw" && yo.y <= 66 && yo.x >= 130 && yo.x <= 230) return ir("calle", 180, 2350);
  if (yo.zona !== "calle"){ L.ini = false; return; }
  if (!L.ini){ L.ini = true; L.t0 = t; L.D = 0; L.cp = 0; }
  if (yo.y >= 2385) return ir("vw", 180, 90);

  // El destino de un toque viene en pantalla: súmale lo que se ha desplazado la cámara
  if (destino && !destino.cam){ destino.y += camY; destino.cam = true; }
  camY = Math.max(0, Math.min(CALLE_H-640, yo.y-360));

  // Detección
  const jugadores = [ella, el].filter(p => p.zona === "calle" && (conn || p === yo));
  const vistos = jugadores.filter(p => expuesto(p, t)).length;
  L.D += vistos ? vistos*0.45*dt : -0.35*dt;
  if (conn && jugadores.length === 2 && Math.hypot(ella.x-el.x, ella.y-el.y) > 320){
    L.D += 0.08*dt;
    if (t > L.sepAviso){ aviso("¡No se separen!"); L.sepAviso = t + 6; }
  }
  L.D = Math.max(0, Math.min(1, L.D));
  PUNTOS.forEach((q, i) => { if (i > L.cp && yo.y < q.y && (!conn || otro.y < q.y)) L.cp = i; });
  if (L.D >= 1 && esJefe()){ volverAlPunto(); enviar({ ev:"n2", k:"caida" }); }
  if (esJefe() && conn && conn.open && t > L.sig){ L.sig = t+1; enviar({ ev:"n2", k:"luces", el:t-L.t0, d:L.D }); }
  if (yo.y <= 70 && t > L.aviso){ aviso("La alcantarilla se construye en el próximo bloque ✨"); L.aviso = t + 5; }

  barraBtn.style.display = "none"; panelM.style.display = "none";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(0, -camY);
  dibujarCalle(t, yo.tipo === "ella" || !conn);
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, t));
  ctx.restore();
  // Indicador de detección
  ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(20, 18, c.width-40, 12);
  ctx.fillStyle = L.D > 0.7 ? "#ff4d5e" : "#ffd25a"; ctx.fillRect(21, 19, (c.width-42)*L.D, 10);
}
bucle12();
// ===== NIVEL 2 · Bloque 4: calle rural (sigilo) =====
const CALLE_H = 2400;                       // largo de la calle (valor ajustable)
const LUCES = [];
for (let i = 0; i < 12; i++){
  const y = 2250 - i*180, tipo = ["fija", "inter", "rep"][i%3];
  LUCES.push({ y:y, tipo:tipo, ph:i*1.7,
    x: tipo === "fija" ? (i%2 ? 150 : 210) : 180,
    r: tipo === "fija" ? 60 : tipo === "inter" ? 82 : 72,
    p: tipo === "inter" ? 6+(i%4) : 8+(i%3)*2 });
}
const ROCAS = [[130,2050],[225,1900],[150,1650],[215,1480],[125,1330],[230,1120],[165,980],[210,830],[135,640],[225,480],[170,320]];
const PUNTOS = [{ x:180, y:2350 }, { x:180, y:1800 }, { x:180, y:1260 }, { x:180, y:720 }];   // últimos puntos seguros
const L = { t0:T(), ini:false, sig:0, aviso:0, D:0, cp:0, sepAviso:0 };
let antes12 = T(), camY = 0;

const pasableB4 = pasable;
pasable = function(x, y){
  if (yo.zona !== "calle") return pasableB4(x, y);
  if (x < 100 || x > 260 || y < 62 || y > 2385) return false;
  return !ROCAS.some(r => Math.hypot(x-r[0], y-r[1]) < 14);
};

// Estado de una luz: encendida, destello previo y segundos que faltan
function luz(l, t){
  const tt = t - L.t0 + l.ph;
  if (l.tipo === "fija") return { on:true, falta:0 };
  const m = tt % l.p;
  if (l.tipo === "inter") return { on: m < l.p*0.5, falta: m < l.p*0.5 ? 0 : l.p-m };
  return { on: m >= l.p-2, flicker: m >= l.p-2.8 && m < l.p-2, falta: m >= l.p-2 ? 0 : l.p-2-m };
}
const expuesto = (p, t) => LUCES.some(l => luz(l, t).on && Math.hypot(p.x-l.x, p.y-l.y) < l.r);

function volverAlPunto(){
  const q = PUNTOS[L.cp];
  yo.x = q.x + (yo.tipo === "ella" ? -14 : 14); yo.y = q.y; destino = null; L.D = 0;
  aviso("Los vieron... vuelven al último punto seguro");
}

// Conexión: luces y caídas
const configurarB4 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev === "n2" && d.k === "luces"){ L.t0 = T() - d.el; L.D = d.d; return; }
    if (d.ev === "n2" && d.k === "caida"){ if (yo.zona === "calle") volverAlPunto(); return; }
    f(d);
  });
  configurarB4();
};

// ---- Dibujo ----
function dibujarCalle(t, previa){
  rect(0, 0, 360, CALLE_H, "#07090f");
  rect(100, 0, 160, CALLE_H, "#2a2a30");
  for (let y = 30; y < CALLE_H; y += 60) rect(178, y, 4, 24, "rgba(255,255,255,.18)");
  for (let y = 40; y < CALLE_H; y += 260){
    rect(4, y, 84, 210, "#2b2430"); rect(272, y, 84, 210, "#2b2430");
    rect(30, y+40, 24, 30, "#3a3340"); rect(306, y+120, 24, 30, "#3a3340");
  }
  PUNTOS.slice(1).forEach(q => rect(104, q.y-6, 152, 12, "rgba(90,120,200,.18)"));   // sombra segura
  ROCAS.forEach(r => { circulo(r[0], r[1], 12, "#55555e"); circulo(r[0]-3, r[1]-3, 5, "#6a6a74"); });
  LUCES.forEach(l => {
    if (l.y < camY-150 || l.y > camY+800) return;
    const st = luz(l, t);
    if (st.on){
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, "rgba(255,235,160,.55)"); g.addColorStop(1, "rgba(255,235,160,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.fill();
      circulo(l.x, l.y, 5, "#fff3b0");
    } else {
      circulo(l.x, l.y, 4, "#3a3a44");
      if (st.flicker && Math.floor(t*14) % 2) circulo(l.x, l.y, 7, "#fff3b0");
      if (previa && l.tipo !== "fija" && st.falta < 3){       // solo ella ve cuánto falta
        ctx.strokeStyle = "rgba(255,235,160,.5)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.stroke();
        ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(Math.ceil(st.falta), l.x, l.y-8);
      }
    }
  });
}

// ---- Atajo temporal para probar ----
const atajo5 = document.createElement("button");
atajo5.textContent = "Ir a la calle";
atajo5.style.cssText = "position:fixed;top:180px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo5.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } ir("calle", 180, 2350); };
document.body.appendChild(atajo5);

// Salida del cementerio hacia la calle: borde de arriba, al centro
const dibujarVW12 = dibujarVW;
dibujarVW = function(){
  dibujarVW12();
  ctx.fillStyle = "#bfe8c9"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("↑ calle", 180, 82);
};

function bucle12(){
  requestAnimationFrame(bucle12);
  const t = T(), dt = Math.min(t-antes12, 0.1); antes12 = t;
  if (!libre) return;
  atajo5.style.display = yo.zona === "fuera" ? "block" : "none";
  if (yo.zona === "vw" && yo.y <= 66 && yo.x >= 130 && yo.x <= 230) return ir("calle", 180, 2350);
  if (yo.zona !== "calle"){ L.ini = false; return; }
  if (!L.ini){ L.ini = true; L.t0 = t; L.D = 0; L.cp = 0; }
  if (yo.y >= 2385) return ir("vw", 180, 90);

  // El destino de un toque viene en pantalla: súmale lo que se ha desplazado la cámara
  if (destino && !destino.cam){ destino.y += camY; destino.cam = true; }
  camY = Math.max(0, Math.min(CALLE_H-640, yo.y-360));

  // Detección
  const jugadores = [ella, el].filter(p => p.zona === "calle" && (conn || p === yo));
  const vistos = jugadores.filter(p => expuesto(p, t)).length;
  L.D += vistos ? vistos*0.45*dt : -0.35*dt;
  if (conn && jugadores.length === 2 && Math.hypot(ella.x-el.x, ella.y-el.y) > 320){
    L.D += 0.08*dt;
    if (t > L.sepAviso){ aviso("¡No se separen!"); L.sepAviso = t + 6; }
  }
  L.D = Math.max(0, Math.min(1, L.D));
  PUNTOS.forEach((q, i) => { if (i > L.cp && yo.y < q.y && (!conn || otro.y < q.y)) L.cp = i; });
  if (L.D >= 1 && esJefe()){ volverAlPunto(); enviar({ ev:"n2", k:"caida" }); }
  if (esJefe() && conn && conn.open && t > L.sig){ L.sig = t+1; enviar({ ev:"n2", k:"luces", el:t-L.t0, d:L.D }); }
  if (yo.y <= 70 && t > L.aviso){ aviso("La alcantarilla se construye en el próximo bloque ✨"); L.aviso = t + 5; }

  barraBtn.style.display = "none"; panelM.style.display = "none";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(0, -camY);
  dibujarCalle(t, yo.tipo === "ella" || !conn);
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, t));
  ctx.restore();
  // Indicador de detección
  ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(20, 18, c.width-40, 12);
  ctx.fillStyle = L.D > 0.7 ? "#ff4d5e" : "#ffd25a"; ctx.fillRect(21, 19, (c.width-42)*L.D, 10);
}
bucle12();
// ===== PARCHE del bloque 4: calle más larga y caída más clara =====
const CALLE2 = 6000;
LUCES.length = 0; ROCAS.length = 0; PUNTOS.length = 0;
for (let i = 0; i < 34; i++){
  const tipo = ["fija", "inter", "rep"][i%3];
  LUCES.push({ y:5850-i*165, tipo:tipo, ph:i*1.7, x: tipo === "fija" ? (i%2 ? 145 : 215) : 180,
    r: tipo === "fija" ? 60 : tipo === "inter" ? 82 : 72,
    p: tipo === "inter" ? 6+(i%4) : 8+(i%3)*2 });
}
for (let j = 0; j < 28; j++) ROCAS.push([125+(j*53)%110, 5700-j*200]);
[5950, 4612, 3292, 1972, 652].forEach(y => PUNTOS.push({ x:180, y:y }));
L.bloq = 0; L.caught = -9;

const pasableB5 = pasable;
pasable = function(x, y){
  if (yo.zona !== "calle") return pasableB5(x, y);
  if (x < 100 || x > 260 || y < 62 || y > CALLE2-15) return false;
  return !ROCAS.some(r => Math.hypot(x-r[0], y-r[1]) < 14);
};

volverAlPunto = function(){
  const q = PUNTOS[L.cp];
  yo.x = q.x + (yo.tipo === "ella" ? -14 : 14); yo.y = q.y; destino = null; L.D = 0;
  L.caught = T(); L.bloq = T() + 1.5;
};

dibujarCalle = function(t, previa){
  rect(0, 0, 360, CALLE2, "#07090f");
  rect(100, 0, 160, CALLE2, "#2a2a30");
  const a = camY-80, b = camY+720;
  for (let y = 30; y < CALLE2; y += 60) if (y > a && y < b) rect(178, y, 4, 24, "rgba(255,255,255,.18)");
  for (let y = 40; y < CALLE2; y += 260){
    if (y < a-210 || y > b) continue;
    rect(4, y, 84, 210, "#2b2430"); rect(272, y, 84, 210, "#2b2430");
    rect(30, y+40, 24, 30, "#3a3340"); rect(306, y+120, 24, 30, "#3a3340");
  }
  PUNTOS.forEach(q => { if (q.y > a && q.y < b) rect(104, q.y-8, 152, 16, "rgba(90,120,200,.3)"); });
  ROCAS.forEach(r => {
    if (r[1] < a || r[1] > b) return;
    circulo(r[0], r[1], 12, "#55555e"); circulo(r[0]-3, r[1]-3, 5, "#6a6a74");
  });
  LUCES.forEach(l => {
    if (l.y < a-80 || l.y > b+80) return;
    const st = luz(l, t);
    if (st.on){
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, "rgba(255,235,160,.55)"); g.addColorStop(1, "rgba(255,235,160,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.fill();
      circulo(l.x, l.y, 5, "#fff3b0");
    } else {
      circulo(l.x, l.y, 4, "#3a3a44");
      if (st.flicker && Math.floor(t*14) % 2) circulo(l.x, l.y, 7, "#fff3b0");
      if (previa && l.tipo !== "fija" && st.falta < 3){
        ctx.strokeStyle = "rgba(255,235,160,.5)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.3); ctx.stroke();
        ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(Math.ceil(st.falta), l.x, l.y-8);
      }
    }
  });
};

atajo5.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } ir("calle", 180, 5950); };

bucle12 = function(){
  requestAnimationFrame(bucle12);
  const t = T(), dt = Math.min(t-antes12, 0.1); antes12 = t;
  if (!libre) return;
  atajo5.style.display = yo.zona === "fuera" ? "block" : "none";
  if (yo.zona === "vw" && yo.y <= 66 && yo.x >= 130 && yo.x <= 230) return ir("calle", 180, 5950);
  if (yo.zona !== "calle"){ L.ini = false; return; }
  if (!L.ini){ L.ini = true; L.t0 = t; L.D = 0; L.cp = 0; }
  if (yo.y >= CALLE2-15) return ir("vw", 180, 90);

  if (t < L.bloq) destino = null;
  if (destino && !destino.cam){ destino.y += camY; destino.cam = true; }
  camY = Math.max(0, Math.min(CALLE2-640, yo.y-360));

  const jugadores = [ella, el].filter(p => p.zona === "calle" && (conn || p === yo));
  const vistos = jugadores.filter(p => expuesto(p, t)).length;
  L.D += vistos ? vistos*0.45*dt : -0.35*dt;
  if (conn && jugadores.length === 2 && Math.hypot(ella.x-el.x, ella.y-el.y) > 320){
    L.D += 0.08*dt;
    if (t > L.sepAviso){ aviso("¡No se separen!"); L.sepAviso = t + 6; }
  }
  L.D = Math.max(0, Math.min(1, L.D));
  PUNTOS.forEach((q, i) => { if (i > L.cp && yo.y < q.y && (!conn || otro.y < q.y)) L.cp = i; });
  if (L.D >= 1 && esJefe()){ volverAlPunto(); enviar({ ev:"n2", k:"caida" }); }
  if (esJefe() && conn && conn.open && t > L.sig){ L.sig = t+1; enviar({ ev:"n2", k:"luces", el:t-L.t0, d:L.D }); }
  if (yo.y <= 70 && t > L.aviso){ aviso("La alcantarilla se construye en el próximo bloque ✨"); L.aviso = t + 5; }

  barraBtn.style.display = "none"; panelM.style.display = "none";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(0, -camY);
  dibujarCalle(t, yo.tipo === "ella" || !conn);
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, t));
  ctx.restore();

  ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(20, 18, c.width-40, 12);
  ctx.fillStyle = L.D > 0.7 ? "#ff4d5e" : "#ffd25a"; ctx.fillRect(21, 19, (c.width-42)*L.D, 10);
  if (t < L.caught + 1.5){
    ctx.fillStyle = "rgba(255,40,60," + (0.5*(1-(t-L.caught)/1.5)) + ")"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("¡Los vieron!", c.width/2, c.height/2);
  }
};
