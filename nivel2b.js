// ===== NIVEL 2 · Bloque 5 (parte 1): alcantarilla =====
const AL = { tiene:false, fijada:false, prog:0, nota:null, ratas:false, cayendo:false, tPick:0, cp:0 };
const REJA_Y = 2640, GAP_X1 = 181, GAP_X2 = 203;
let sem = 512;
const rnd = () => (sem = (sem*1103515245 + 12345) % 2147483648) / 2147483648;
const CW = 4, CH = 7, TW = 2*CW+1, TH = 2*CH+1;
const DIR4 = [[1,0],[-1,0],[0,1],[0,-1]];
const mapa = Array.from({ length:TH }, () => Array(TW).fill(1));

// El laberinto sale igual en los dos teléfonos (siempre el mismo)
(function(){
  const vis = Array.from({ length:CH }, () => Array(CW).fill(false));
  const pila = [[0, CH-1]]; vis[CH-1][0] = true; mapa[2*(CH-1)+1][1] = 0;
  while (pila.length){
    const [i, j] = pila[pila.length-1];
    const v = DIR4.map(d => [i+d[0], j+d[1], d]).filter(([a, b]) => a >= 0 && a < CW && b >= 0 && b < CH && !vis[b][a]);
    if (!v.length){ pila.pop(); continue; }
    const [a, b, d] = v[Math.floor(rnd()*v.length)];
    vis[b][a] = true; mapa[2*b+1][2*a+1] = 0; mapa[2*j+1+d[1]][2*i+1+d[0]] = 0;
    pila.push([a, b]);
  }
  for (let k = 0; k < 5; k++){            // atajos: más bifurcaciones
    const x = 2+Math.floor(rnd()*6), y = 2+Math.floor(rnd()*12);
    if (mapa[y][x] === 1 && ((x%2 === 0) !== (y%2 === 0))) mapa[y][x] = 0;
  }
})();

// Distancias desde la entrada: la barra va en lo más lejano
const prof = Array.from({ length:TH }, () => Array(TW).fill(-1));
(function(){
  const cola = [[1, TH-2]]; prof[TH-2][1] = 0;
  while (cola.length){
    const [x, y] = cola.shift();
    DIR4.forEach(([dx, dy]) => {
      const a = x+dx, b = y+dy;
      if (mapa[b] && mapa[b][a] === 0 && prof[b][a] < 0){ prof[b][a] = prof[y][x]+1; cola.push([a, b]); }
    });
  }
})();
const celdas = [];
prof.forEach((fila, r) => fila.forEach((d, c) => { if (d >= 0) celdas.push({ c:c, r:r, d:d }); }));
const meta = celdas.reduce((m, q) => q.d > m.d ? q : m);
const BARRA = { x:meta.c*40+20, y:20+meta.r*40+20 };
const RATAS_POS = [8, 14, 20, 26, 32].map(n => celdas.find(q => q.d === n)).filter(Boolean)
  .map(q => ({ x:q.c*40+20, y:20+q.r*40+20 }));

const sueloAlc = (x, y) => { const r = Math.floor((y-20)/40), c2 = Math.floor(x/40); return !!(mapa[r] && mapa[r][c2] === 0); };
const libreAlc = (x, y, m) => sueloAlc(x-m, y-m) && sueloAlc(x+m, y-m) && sueloAlc(x-m, y+m) && sueloAlc(x+m, y+m);

const pasableB5 = pasable;
pasable = function(x, y){
  if (yo.zona === "alc") return libreAlc(x, y, 9);
  // La reja cierra la calle; solo el hueco queda abierto (y ahí se cae)
  if (yo.zona === "calle" && !AL.fijada && y > REJA_Y-22 && y < REJA_Y+22 && !(x >= GAP_X1 && x <= GAP_X2)) return false;
  return pasableB5(x, y);
};

// ---- Ratas de sombra (las maneja el anfitrión) ----
function spawnRatas(){
  RATAS_POS.forEach(p => {
    OBJ["z"+(idF++)] = { x:p.x, y:p.y, vida:40, max:40, zona:"alc", e:"rata", t:T(),
      dir:{ x:0, y:0 }, pego:[], charco:0, borra:0, ult:0 };
  });
}
function pensarRatas(t, dt){
  const vivos = [ella, el].filter(p => p.zona === "alc" && (conn || p === yo));
  if (!vivos.length) return;
  Object.keys(OBJ).filter(k => OBJ[k].e === "rata" && !OBJ[k].borra).forEach(k => {
    const m = OBJ[k];
    if (activo("jaula") && jaula.obj === m) return;
    const p = vivos.slice().sort((a, b) => Math.hypot(a.x-m.x, a.y-m.y) - Math.hypot(b.x-m.x, b.y-m.y))[0];
    const dx = p.x-m.x, dy = p.y-m.y, d = Math.hypot(dx, dy) || 1;
    if (d > 140) return;
    if (d > 16){
      const nx = m.x + dx/d*55*dt, ny = m.y + dy/d*55*dt;
      if (libreAlc(nx, m.y, 7)) m.x = nx;
      if (libreAlc(m.x, ny, 7)) m.y = ny;
    } else if (t - m.ult > 1){ herir(p, 6); m.ult = t; }
  });
}
function rata(m, t){
  ctx.save(); ctx.globalAlpha = m.borra ? Math.max(0, 1-(t-m.borra)) : 1;
  ctx.fillStyle = "#1c1824"; ctx.beginPath(); ctx.ellipse(m.x, m.y, 13, 8, 0, 0, 6.3); ctx.fill();
  ctx.strokeStyle = "#1c1824"; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(m.x-12, m.y); ctx.lineTo(m.x-22, m.y+4+Math.sin(t*8)*3); ctx.stroke();
  circulo(m.x+9, m.y-2, 2, "#ff4d5e"); circulo(m.x+9, m.y+3, 2, "#ff4d5e");
  ctx.restore(); barraVida(m, m.max);
}
// ===== NIVEL 2 · Bloque 5 (parte 2): reja, caída y barra =====
// Dibujo de la alcantarilla en la calle
const dibujarCalle5 = dibujarCalle;
dibujarCalle = function(t, previa){
  dibujarCalle5(t, previa);
  rect(100, REJA_Y-20, 160, 40, "#07080c");
  for (let i = 0; i < 11; i++){
    if (i === 6 && !AL.fijada) continue;          // la barra que falta
    rect(106+i*14, REJA_Y-20, 4, 40, i === 6 ? "#c9ccd6" : "#6a6a74");
  }
  rect(100, REJA_Y-22, 160, 3, "#55555e"); rect(100, REJA_Y+19, 160, 3, "#55555e");
  if (!AL.fijada){
    ctx.fillStyle = "rgba(255,220,120," + (0.35+0.25*Math.sin(t*4)) + ")";
    ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", 192, REJA_Y+5);
  }
};

function bajar(){
  AL.cayendo = false; AL.cp = L.cp;
  ir("alc", yo.tipo === "ella" ? 50 : 70, 560);
  if (esJefe() && !AL.ratas){ AL.ratas = true; spawnRatas(); }
  aviso("¡Cayeron! Encuentren la barra 🔧");
}
function caer(){
  AL.cayendo = true; destino = null; enviar({ ev:"n2", k:"caer" });
  aviso("¡Cuidado! 😮"); setTimeout(bajar, 700);
}
function fijar(){
  if (AL.fijada) return;
  AL.fijada = true; AL.nota = { x:180, y:REJA_Y-45, tomada:false }; aviso("¡Reja arreglada! ✨");
}
function tomarNotaAlc(propia){
  if (!AL.nota || AL.nota.tomada) return;
  AL.nota.tomada = true;
  recuerdos.push("«Siempre estaré ahí para no dejarte caer»");
  btnRec.textContent = "📝 " + recuerdos.length; btnRec.style.display = "block";
  aviso("Recuerdo guardado 📝");
  if (propia) enviar({ ev:"n2", k:"notaAlc" });
}
addEventListener("pointerdown", e => {
  if (e.target !== c || yo.zona !== "calle" || !AL.nota || AL.nota.tomada) return;
  const x = (e.clientX-ox)/s, y = (e.clientY-oy)/s + camY;
  if (Math.hypot(x-AL.nota.x, y-AL.nota.y) < 32) tomarNotaAlc(true);
}, true);

// Conexión
const configurarB5 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "caer"){
      if (yo.zona === "calle" && !AL.cayendo){ AL.cayendo = true; aviso("¡Salta tras él! 💜"); setTimeout(bajar, 1200); }
    } else if (d.k === "barra"){ AL.tiene = true; AL.tPick = T(); }
    else if (d.k === "fijada") fijar();
    else if (d.k === "notaAlc") tomarNotaAlc(false);
    else f(d);
  });
  configurarB5();
};

// Botón para colocar la barra (los dos presionan a la vez)
const btnCol = document.createElement("button");
btnCol.textContent = "COLOCAR BARRA";
btnCol.style.cssText = "position:fixed;bottom:16px;left:20px;font-size:18px;padding:14px 20px;display:none;touch-action:none;user-select:none;background:#7a4fb5";
document.body.appendChild(btnCol);
btnCol.onpointerdown = e => { e.preventDefault(); yo.hold = true; enviar({ ev:"n2", k:"hold", v:true }); };
["onpointerup", "onpointerleave", "onpointercancel"].forEach(ev => btnCol[ev] = soltar);
btnCol.oncontextmenu = e => e.preventDefault();

// Atajo temporal
const atajo6 = document.createElement("button");
atajo6.textContent = "Ir a la alcantarilla";
atajo6.style.cssText = "position:fixed;top:216px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo6.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } ir("calle", 180, REJA_Y+120); };
document.body.appendChild(atajo6);

let antes13 = T();
function bucle13(){
  requestAnimationFrame(bucle13);
  const t = T(), dt = Math.min(t-antes13, 0.1); antes13 = t;
  if (!libre) return;
  atajo6.style.display = yo.zona === "fuera" ? "block" : "none";
  if (esJefe() && (yo.zona === "alc" || (conn && (ella.zona === "alc" || el.zona === "alc")))) pensarRatas(t, dt);
  const z = yo.zona;
  btnCol.style.display = "none";

  if (z === "calle"){
    if (L.cp < AL.cp) L.cp = AL.cp;
    if (!AL.fijada && !AL.cayendo && yo.y <= REJA_Y+10 && yo.x >= 183 && yo.x <= 201) caer();
    const mostrar = AL.tiene && !AL.fijada && Math.abs(yo.y-REJA_Y) < 130;
    btnCol.style.display = mostrar ? "block" : "none";
    if (mostrar){
      const dos = yo.hold && (!conn || otro.hold);
      AL.prog = dos ? Math.min(5, AL.prog+dt) : Math.max(0, AL.prog-dt*1.5);
      if (AL.prog >= 5){ fijar(); enviar({ ev:"n2", k:"fijada" }); }
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(c.width*0.1, c.height-84, c.width*0.8, 12);
      ctx.fillStyle = "#c9a6ff"; ctx.fillRect(c.width*0.1+1, c.height-83, (c.width*0.8-2)*AL.prog/5, 10);
    }
    if (AL.nota && !AL.nota.tomada){
      ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.translate(0, -camY);
      rect(AL.nota.x-10, AL.nota.y-7+Math.sin(t*3)*2, 20, 14, "#fff3b0");
      ctx.fillStyle = "#5b3b5e"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✉", AL.nota.x, AL.nota.y+4);
      ctx.restore();
    }
    return;
  }
  if (z !== "alc") return;

  // Dentro del laberinto
  barraBtn.style.display = "none"; panelM.style.display = "none";
  const dB = Math.hypot(yo.x-BARRA.x, yo.y-BARRA.y);
  if (!AL.tiene && dB < 24){
    AL.tiene = true; AL.tPick = t; enviar({ ev:"n2", k:"barra" });
    aviso("¡La barra! Aparece una escalera 🪜");
  } else if (AL.tiene && t > AL.tPick+1.5 && dB < 22){
    ir("calle", yo.tipo === "ella" ? 168 : 192, REJA_Y+90); return;
  }

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  rect(0, 0, 360, 640, "#05070c");
  for (let r = 0; r < TH; r++) for (let q = 0; q < TW; q++){
    const x = q*40, y = 20+r*40;
    if (mapa[r][q]) rect(x, y, 40, 40, "#1b2333");
    else { rect(x, y, 40, 40, "#4a4f5a"); if ((q*7+r*13)%5 === 0) rect(x+4, y+10, 32, 20, "rgba(40,90,140,.4)"); }
  }
  if (!AL.tiene){
    circulo(BARRA.x, BARRA.y, 14+3*Math.sin(t*5), "rgba(255,235,150,.3)");
    rect(BARRA.x-14, BARRA.y-3, 28, 6, "#c9ccd6");
  } else {
    rect(BARRA.x-10, BARRA.y-16, 4, 32, "#8a5a2a"); rect(BARRA.x+6, BARRA.y-16, 4, 32, "#8a5a2a");
    for (let k = -12; k <= 12; k += 8) rect(BARRA.x-10, BARRA.y+k, 20, 3, "#b27a3a");
  }
  monstruos().forEach(m => { if (m.e === "rata") rata(m, t); });
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => {
    if (p.zona !== "alc") return;
    persona(p, t); barraVida(p, CFG.vida);
  });
  ctx.restore();
  ctx.fillStyle = "#c9a6ff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(AL.tiene ? "Suban por la escalera" : "Encuentren la barra", c.width/2, 30);
}
bucle13();
